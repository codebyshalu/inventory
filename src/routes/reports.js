const express = require('express');
const puppeteer = require('puppeteer');
const XLSX = require('xlsx');
const createCsvWriter = require('csv-writer').createObjectCsvWriter;
const { Op } = require('sequelize');
const { authenticateToken } = require('../middleware/auth');
const { Item, StockTransaction, Category, User } = require('../models');
const logger = require('../utils/logger');

const router = express.Router();

/**
 * @swagger
 * /reports/export/{format}:
 *   get:
 *     summary: Export reports in various formats
 *     description: Export inventory reports as PDF, Excel, or CSV
 *     tags: [Reports]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: format
 *         required: true
 *         schema:
 *           type: string
 *           enum: [pdf, excel, csv]
 *         description: Export format
 *       - in: query
 *         name: dateFrom
 *         schema:
 *           type: string
 *           format: date
 *         description: Start date for report
 *       - in: query
 *         name: dateTo
 *         schema:
 *           type: string
 *           format: date
 *         description: End date for report
 *       - in: query
 *         name: category
 *         schema:
 *           type: string
 *         description: Filter by category
 *       - in: query
 *         name: supplier
 *         schema:
 *           type: string
 *         description: Filter by supplier
 *     responses:
 *       200:
 *         description: Report exported successfully
 *         content:
 *           application/pdf:
 *             schema:
 *               type: string
 *               format: binary
 *           application/vnd.openxmlformats-officedocument.spreadsheetml.sheet:
 *             schema:
 *               type: string
 *               format: binary
 *           text/csv:
 *             schema:
 *               type: string
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden - Admin access required
 *       500:
 *         description: Internal server error
 */
router.get('/export/:format', authenticateToken, async (req, res) => {
  try {
    // Check if user is admin
    if (req.user.role !== 'admin') {
      return res.status(403).json({ 
        success: false, 
        message: 'Admin access required for report exports' 
      });
    }

    const { format } = req.params;
    const { dateFrom, dateTo, category, supplier } = req.query;

    // Validate format
    if (!['pdf', 'excel', 'csv'].includes(format)) {
      return res.status(400).json({ 
        success: false, 
        message: 'Invalid format. Supported formats: pdf, excel, csv' 
      });
    }

    // Generate report data
    const reportData = await generateReportData({
      dateFrom,
      dateTo,
      category,
      supplier
    });

    const today = new Date().toISOString().split('T')[0];
    const filename = `inventory-report-${today}`;

    switch (format) {
      case 'pdf':
        await exportPDF(res, reportData, filename);
        break;
      case 'excel':
        await exportExcel(res, reportData, filename);
        break;
      case 'csv':
        await exportCSV(res, reportData, filename);
        break;
    }

  } catch (error) {
    logger.error('Error exporting report:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to export report',
      error: error.message 
    });
  }
});

async function generateReportData(filters) {
  const { dateFrom, dateTo, category, supplier } = filters;
  
  // Build where clause for date range
  let whereClause = {};
  if (dateFrom || dateTo) {
    whereClause.createdAt = {};
    if (dateFrom) whereClause.createdAt[Op.gte] = new Date(dateFrom);
    if (dateTo) whereClause.createdAt[Op.lte] = new Date(dateTo);
  }

  // Get transactions
  const transactions = await StockTransaction.findAll({
    where: whereClause,
    include: [
      { model: Item, as: 'item', include: [{ model: Category, as: 'category' }] },
      { model: User, as: 'user' }
    ],
    order: [['createdAt', 'DESC']]
  });

  // Get items
  const items = await Item.findAll({
    include: [{ model: Category, as: 'category' }],
    order: [['name', 'ASC']]
  });

  // Get categories
  const categories = await Category.findAll({
    order: [['name', 'ASC']]
  });

  // Calculate summary statistics
  const totalSales = transactions
    .filter(t => t.type === 'sale' && t.status === 'completed')
    .reduce((sum, t) => sum + (t.quantity * t.price), 0);

  const totalPurchases = transactions
    .filter(t => t.type === 'purchase' && t.status === 'completed')
    .reduce((sum, t) => sum + (t.quantity * t.price), 0);

  const totalItems = items.length;
  const totalCategories = categories.length;
  const completedTransactions = transactions.filter(t => t.status === 'completed').length;
  const pendingTransactions = transactions.filter(t => t.status === 'pending').length;

  // Top products by sales
  const productSales = {};
  transactions
    .filter(t => t.type === 'sale' && t.status === 'completed')
    .forEach(t => {
      const productName = t.item?.name || 'Unknown';
      productSales[productName] = (productSales[productName] || 0) + (t.quantity * t.price);
    });

  const topProducts = Object.entries(productSales)
    .map(([name, sales]) => ({ name, sales }))
    .sort((a, b) => b.sales - a.sales)
    .slice(0, 10);

  return {
    summary: {
      totalSales,
      totalPurchases,
      totalItems,
      totalCategories,
      completedTransactions,
      pendingTransactions,
      reportDate: new Date().toISOString(),
      dateRange: { from: dateFrom, to: dateTo }
    },
    transactions: transactions.map(t => ({
      id: t.id,
      type: t.type,
      itemName: t.item?.name || 'Unknown',
      category: t.item?.category?.name || 'Unknown',
      quantity: t.quantity,
      price: t.price,
      total: t.quantity * t.price,
      user: t.user?.username || 'Unknown',
      status: t.status,
      date: t.createdAt
    })),
    items: items.map(item => ({
      id: item.id,
      name: item.name,
      sku: item.sku,
      category: item.category?.name || 'Unknown',
      price: item.price,
      stock: item.stock,
      status: item.status
    })),
    categories: categories.map(cat => ({
      id: cat.id,
      name: cat.name,
      description: cat.description,
      itemCount: items.filter(item => item.categoryId === cat.id).length
    })),
    topProducts
  };
}

async function exportPDF(res, data, filename) {
  try {
    const browser = await puppeteer.launch({ 
      headless: true,
      args: ['--no-sandbox', '--disable-setuid-sandbox']
    });
    const page = await browser.newPage();

    const html = generateReportHTML(data);
    await page.setContent(html, { waitUntil: 'networkidle0' });

    const pdfBuffer = await page.pdf({
      format: 'A4',
      printBackground: true,
      margin: {
        top: '20mm',
        right: '20mm',
        bottom: '20mm',
        left: '20mm'
      }
    });

    await browser.close();

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}.pdf"`);
    res.send(pdfBuffer);
  } catch (error) {
    throw new Error(`PDF generation failed: ${error.message}`);
  }
}

async function exportExcel(res, data, filename) {
  try {
    const workbook = XLSX.utils.book_new();

    // Summary sheet
    const summaryData = [
      ['Inventory Report Summary'],
      [''],
      ['Total Sales', `$${data.summary.totalSales.toFixed(2)}`],
      ['Total Purchases', `$${data.summary.totalPurchases.toFixed(2)}`],
      ['Total Items', data.summary.totalItems],
      ['Total Categories', data.summary.totalCategories],
      ['Completed Transactions', data.summary.completedTransactions],
      ['Pending Transactions', data.summary.pendingTransactions],
      ['Report Date', data.summary.reportDate],
      ['Date Range', `${data.summary.dateRange.from || 'All'} to ${data.summary.dateRange.to || 'All'}`]
    ];

    const summarySheet = XLSX.utils.aoa_to_sheet(summaryData);
    XLSX.utils.book_append_sheet(workbook, summarySheet, 'Summary');

    // Transactions sheet
    const transactionHeaders = ['ID', 'Type', 'Item', 'Category', 'Quantity', 'Price', 'Total', 'User', 'Status', 'Date'];
    const transactionRows = data.transactions.map(t => [
      t.id, t.type, t.itemName, t.category, t.quantity, t.price, t.total, t.user, t.status, t.date
    ]);
    const transactionSheet = XLSX.utils.aoa_to_sheet([transactionHeaders, ...transactionRows]);
    XLSX.utils.book_append_sheet(workbook, transactionSheet, 'Transactions');

    // Items sheet
    const itemHeaders = ['ID', 'Name', 'SKU', 'Category', 'Price', 'Stock', 'Status'];
    const itemRows = data.items.map(item => [
      item.id, item.name, item.sku, item.category, item.price, item.stock, item.status
    ]);
    const itemSheet = XLSX.utils.aoa_to_sheet([itemHeaders, ...itemRows]);
    XLSX.utils.book_append_sheet(workbook, itemSheet, 'Items');

    // Top Products sheet
    const topProductsHeaders = ['Product Name', 'Total Sales'];
    const topProductsRows = data.topProducts.map(p => [p.name, p.sales]);
    const topProductsSheet = XLSX.utils.aoa_to_sheet([topProductsHeaders, ...topProductsRows]);
    XLSX.utils.book_append_sheet(workbook, topProductsSheet, 'Top Products');

    const excelBuffer = XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' });

    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}.xlsx"`);
    res.send(excelBuffer);
  } catch (error) {
    throw new Error(`Excel generation failed: ${error.message}`);
  }
}

async function exportCSV(res, data, filename) {
  try {
    const csvWriter = createCsvWriter({
      path: `${filename}.csv`,
      header: [
        { id: 'type', title: 'Type' },
        { id: 'id', title: 'ID' },
        { id: 'name', title: 'Name' },
        { id: 'category', title: 'Category' },
        { id: 'quantity', title: 'Quantity' },
        { id: 'price', title: 'Price' },
        { id: 'total', title: 'Total' },
        { id: 'user', title: 'User' },
        { id: 'status', title: 'Status' },
        { id: 'date', title: 'Date' }
      ]
    });

    // Combine transactions and items data
    const csvData = [
      ...data.transactions.map(t => ({
        type: 'Transaction',
        id: t.id,
        name: t.itemName,
        category: t.category,
        quantity: t.quantity,
        price: t.price,
        total: t.total,
        user: t.user,
        status: t.status,
        date: t.date
      })),
      ...data.items.map(item => ({
        type: 'Item',
        id: item.id,
        name: item.name,
        category: item.category,
        quantity: item.stock,
        price: item.price,
        total: item.stock * item.price,
        user: '',
        status: item.status,
        date: ''
      }))
    ];

    await csvWriter.writeRecords(csvData);

    // Read the generated file and send it
    const fs = require('fs');
    const csvContent = fs.readFileSync(`${filename}.csv`);
    fs.unlinkSync(`${filename}.csv`); // Clean up

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}.csv"`);
    res.send(csvContent);
  } catch (error) {
    throw new Error(`CSV generation failed: ${error.message}`);
  }
}

function generateReportHTML(data) {
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>Inventory Report</title>
      <style>
        body { font-family: Arial, sans-serif; margin: 0; padding: 20px; }
        .header { text-align: center; margin-bottom: 30px; }
        .summary { display: grid; grid-template-columns: repeat(2, 1fr); gap: 20px; margin-bottom: 30px; }
        .summary-item { background: #f5f5f5; padding: 15px; border-radius: 5px; }
        .summary-item h3 { margin: 0 0 10px 0; color: #333; }
        .summary-item .value { font-size: 24px; font-weight: bold; color: #007bff; }
        table { width: 100%; border-collapse: collapse; margin-bottom: 20px; }
        th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
        th { background-color: #f2f2f2; }
        .section { margin-bottom: 30px; }
        .section h2 { color: #333; border-bottom: 2px solid #007bff; padding-bottom: 5px; }
      </style>
    </head>
    <body>
      <div class="header">
        <h1>Inventory Management Report</h1>
        <p>Generated on ${new Date().toLocaleDateString()}</p>
      </div>

      <div class="summary">
        <div class="summary-item">
          <h3>Total Sales</h3>
          <div class="value">$${data.summary.totalSales.toFixed(2)}</div>
        </div>
        <div class="summary-item">
          <h3>Total Purchases</h3>
          <div class="value">$${data.summary.totalPurchases.toFixed(2)}</div>
        </div>
        <div class="summary-item">
          <h3>Total Items</h3>
          <div class="value">${data.summary.totalItems}</div>
        </div>
        <div class="summary-item">
          <h3>Total Categories</h3>
          <div class="value">${data.summary.totalCategories}</div>
        </div>
      </div>

      <div class="section">
        <h2>Recent Transactions</h2>
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Type</th>
              <th>Item</th>
              <th>Category</th>
              <th>Quantity</th>
              <th>Price</th>
              <th>Total</th>
              <th>User</th>
              <th>Status</th>
              <th>Date</th>
            </tr>
          </thead>
          <tbody>
            ${data.transactions.slice(0, 20).map(t => `
              <tr>
                <td>${t.id}</td>
                <td>${t.type}</td>
                <td>${t.itemName}</td>
                <td>${t.category}</td>
                <td>${t.quantity}</td>
                <td>$${t.price}</td>
                <td>$${t.total}</td>
                <td>${t.user}</td>
                <td>${t.status}</td>
                <td>${new Date(t.date).toLocaleDateString()}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>

      <div class="section">
        <h2>Top Products by Sales</h2>
        <table>
          <thead>
            <tr>
              <th>Product Name</th>
              <th>Total Sales</th>
            </tr>
          </thead>
          <tbody>
            ${data.topProducts.map(p => `
              <tr>
                <td>${p.name}</td>
                <td>$${p.sales.toFixed(2)}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    </body>
    </html>
  `;
}

module.exports = router;
