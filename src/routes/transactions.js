const express = require('express');
const { StockTransaction, Item, User } = require('../models');
const { authenticateToken, requireManager } = require('../middleware/auth');
const { 
  validateTransactionCreation, 
  validateTransactionId,
  validatePagination,
  validateDateRange
} = require('../middleware/validation');
const { 
  auditAction, 
  logAuditAction 
} = require('../middleware/audit');
const logger = require('../utils/logger');

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Transactions
 *   description: Stock transaction management endpoints
 */

/**
 * @swagger
 * /transactions:
 *   get:
 *     summary: Get all transactions
 *     description: Retrieve stock transactions with pagination, filtering, and sorting
 *     tags: [Transactions]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           minimum: 1
 *           default: 1
 *         description: Page number for pagination
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 100
 *           default: 50
 *         description: Number of items per page
 *       - in: query
 *         name: item_id
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Filter by item ID
 *       - in: query
 *         name: user_id
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Filter by user ID
 *       - in: query
 *         name: transaction_type
 *         schema:
 *           type: string
 *           enum: [in, out]
 *         description: Filter by transaction type
 *       - in: query
 *         name: start_date
 *         schema:
 *           type: string
 *           format: date
 *         description: Start date for date range filter
 *       - in: query
 *         name: end_date
 *         schema:
 *           type: string
 *           format: date
 *         description: End date for date range filter
 *       - in: query
 *         name: sort_by
 *         schema:
 *           type: string
 *           enum: [transaction_date, created_at, quantity]
 *           default: transaction_date
 *         description: Field to sort by
 *       - in: query
 *         name: sort_order
 *         schema:
 *           type: string
 *           enum: [ASC, DESC]
 *           default: DESC
 *         description: Sort order
 *     responses:
 *       200:
 *         description: Transactions retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 transactions:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/StockTransaction'
 *                 pagination:
 *                   $ref: '#/components/schemas/Pagination'
 *       400:
 *         description: Bad request
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       401:
 *         description: Unauthorized (requires authentication)
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
// Get all transactions with pagination and filtering
router.get('/', 
  authenticateToken,
  validatePagination,
  validateDateRange,
  async (req, res) => {
    try {
      const { 
        page = 1, 
        limit = 50, 
        item_id, 
        user_id, 
        transaction_type,
        start_date,
        end_date,
        sort_by = 'transaction_date',
        sort_order = 'DESC'
      } = req.query;
      
      const offset = (page - 1) * limit;
      
      // Build where clause
      const whereClause = {};
      
      if (item_id) {
        whereClause.item_id = item_id;
      }
      
      if (user_id) {
        whereClause.user_id = user_id;
      }
      
      if (transaction_type) {
        whereClause.transaction_type = transaction_type;
      }
      
      if (start_date && end_date) {
        whereClause.transaction_date = {
          [require('sequelize').Op.between]: [new Date(start_date), new Date(end_date)]
        };
      }
      
      // Get transactions
      const transactions = await StockTransaction.findAndCountAll({
        where: whereClause,
        include: [
          {
            model: Item,
            as: 'item',
            attributes: ['id', 'sku', 'name', 'category_id'],
            include: [{
              model: require('../models/Category'),
              as: 'category',
              attributes: ['id', 'name']
            }]
          },
          {
            model: User,
            as: 'user',
            attributes: ['id', 'first_name', 'last_name', 'email']
          }
        ],
        limit: parseInt(limit),
        offset: parseInt(offset),
        order: [[sort_by, sort_order.toUpperCase()]]
      });
      
      // Calculate pagination info
      const totalPages = Math.ceil(transactions.count / limit);
      const hasNextPage = page < totalPages;
      const hasPrevPage = page > 1;
      
      res.json({
        transactions: transactions.rows,
        pagination: {
          current_page: parseInt(page),
          total_pages: totalPages,
          total_items: transactions.count,
          items_per_page: parseInt(limit),
          has_next_page: hasNextPage,
          has_prev_page: hasPrevPage
        }
      });
    } catch (error) {
      logger.error('Failed to get transactions:', error);
      res.status(500).json({
        error: 'Failed to get transactions',
        message: 'An error occurred while retrieving transactions'
      });
    }
  }
);

// Get transaction by ID
router.get('/:id', 
  authenticateToken,
  validateTransactionId,
  async (req, res) => {
    try {
      const { id } = req.params;
      
      const transaction = await StockTransaction.findByPk(id, {
        include: [
          {
            model: Item,
            as: 'item',
            attributes: ['id', 'sku', 'name', 'category_id'],
            include: [{
              model: require('../models/Category'),
              as: 'category',
              attributes: ['id', 'name']
            }]
          },
          {
            model: User,
            as: 'user',
            attributes: ['id', 'first_name', 'last_name', 'email']
          }
        ]
      });
      
      if (!transaction) {
        return res.status(404).json({
          error: 'Transaction not found',
          message: 'The specified transaction does not exist'
        });
      }
      
      res.json({
        transaction
      });
    } catch (error) {
      logger.error('Failed to get transaction:', error);
      res.status(500).json({
        error: 'Failed to get transaction',
        message: 'An error occurred while retrieving the transaction'
      });
    }
  }
);

// Create new stock transaction
router.post('/', 
  authenticateToken, 
  requireManager,
  validateTransactionCreation,
  auditAction('transaction', 'create'),
  async (req, res) => {
    try {
      const { 
        item_id, 
        transaction_type, 
        quantity, 
        reference_number, 
        notes,
        transaction_date 
      } = req.body;
      
      // Validate item exists
      const item = await Item.findByPk(item_id);
      if (!item) {
        return res.status(400).json({
          error: 'Invalid item',
          message: 'The specified item does not exist'
        });
      }
      
      // Check if item is deleted
      if (item.is_deleted) {
        return res.status(400).json({
          error: 'Item not available',
          message: 'Cannot create transactions for deleted items'
        });
      }
      
      // Get current stock for validation
      const currentStock = await item.getCurrentStock();
      
      // Validate stock-out transaction
      if (transaction_type === 'out' && currentStock < quantity) {
        return res.status(400).json({
          error: 'Insufficient stock',
          message: `Cannot remove ${quantity} items. Current stock: ${currentStock}`,
          current_stock: currentStock,
          requested_quantity: quantity
        });
      }
      
      // Create transaction
      const transaction = await StockTransaction.create({
        item_id,
        user_id: req.user.id,
        transaction_type,
        quantity: parseInt(quantity),
        reference_number,
        notes,
        transaction_date: transaction_date ? new Date(transaction_date) : new Date()
      });
      
      // Get updated stock level
      const newStock = await item.getCurrentStock();
      
      logger.info(`Stock transaction created: ${transaction_type} ${quantity} ${item.name}`, { 
        transactionId: transaction.id, 
        itemId: item.id,
        userId: req.user.id,
        newStock
      });
      
      res.status(201).json({
        message: 'Transaction created successfully',
        transaction: {
          ...transaction.toJSON(),
          item: {
            id: item.id,
            sku: item.sku,
            name: item.name
          },
          user: {
            id: req.user.id,
            first_name: req.user.first_name,
            last_name: req.user.last_name
          }
        },
        stock_update: {
          previous_stock: currentStock,
          new_stock: newStock,
          change: transaction_type === 'in' ? quantity : -quantity
        }
      });
    } catch (error) {
      logger.error('Failed to create transaction:', error);
      res.status(500).json({
        error: 'Transaction creation failed',
        message: 'An error occurred while creating the transaction'
      });
    }
  },
  logAuditAction
);

// Get transaction summary for an item
router.get('/item/:item_id/summary', 
  authenticateToken,
  async (req, res) => {
    try {
      const { item_id } = req.params;
      const { start_date, end_date } = req.query;
      
      // Validate item exists
      const item = await Item.findByPk(item_id);
      if (!item) {
        return res.status(404).json({
          error: 'Item not found',
          message: 'The specified item does not exist'
        });
      }
      
      // Get transaction summary
      const summary = await StockTransaction.getTransactionSummary(
        item_id,
        start_date ? new Date(start_date) : null,
        end_date ? new Date(end_date) : null
      );
      
      // Get current stock
      const currentStock = await item.getCurrentStock();
      
      res.json({
        item: {
          id: item.id,
          sku: item.sku,
          name: item.name
        },
        summary: {
          ...summary,
          current_stock: currentStock
        },
        date_range: {
          start_date: start_date || null,
          end_date: end_date || null
        }
      });
    } catch (error) {
      logger.error('Failed to get transaction summary:', error);
      res.status(500).json({
        error: 'Failed to get summary',
        message: 'An error occurred while retrieving the transaction summary'
      });
    }
  }
);

// Get low stock alerts
router.get('/alerts/low-stock', 
  authenticateToken,
  async (req, res) => {
    try {
      const lowStockItems = await StockTransaction.getLowStockAlerts();
      
      res.json({
        low_stock_items: lowStockItems,
        total_alerts: lowStockItems.length,
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      logger.error('Failed to get low stock alerts:', error);
      res.status(500).json({
        error: 'Failed to get alerts',
        message: 'An error occurred while retrieving low stock alerts'
      });
    }
  }
);

// Get transaction statistics
router.get('/stats/overview', 
  authenticateToken,
  validateDateRange,
  async (req, res) => {
    try {
      const { start_date, end_date } = req.query;
      
      const whereClause = {};
      
      if (start_date && end_date) {
        whereClause.transaction_date = {
          [require('sequelize').Op.between]: [new Date(start_date), new Date(end_date)]
        };
      }
      
      // Get transaction counts by type
      const stockInCount = await StockTransaction.count({
        where: { ...whereClause, transaction_type: 'in' }
      });
      
      const stockOutCount = await StockTransaction.count({
        where: { ...whereClause, transaction_type: 'out' }
      });
      
      // Get total quantities
      const stockInTotal = await StockTransaction.sum('quantity', {
        where: { ...whereClause, transaction_type: 'in' }
      });
      
      const stockOutTotal = await StockTransaction.sum('quantity', {
        where: { ...whereClause, transaction_type: 'out' }
      });
      
      // Get recent transactions
      const recentTransactions = await StockTransaction.findAll({
        where: whereClause,
        include: [
          {
            model: Item,
            as: 'item',
            attributes: ['id', 'sku', 'name']
          },
          {
            model: User,
            as: 'user',
            attributes: ['id', 'first_name', 'last_name']
          }
        ],
        order: [['transaction_date', 'DESC']],
        limit: 10
      });
      
      res.json({
        transaction_counts: {
          stock_in: stockInCount,
          stock_out: stockOutCount,
          total: stockInCount + stockOutCount
        },
        quantities: {
          stock_in: stockInTotal || 0,
          stock_out: stockOutTotal || 0,
          net_change: (stockInTotal || 0) - (stockOutTotal || 0)
        },
        recent_transactions: recentTransactions,
        date_range: {
          start_date: start_date || null,
          end_date: end_date || null
        }
      });
    } catch (error) {
      logger.error('Failed to get transaction statistics:', error);
      res.status(500).json({
        error: 'Failed to get statistics',
        message: 'An error occurred while retrieving transaction statistics'
      });
    }
  }
);

// Get user transaction history
router.get('/user/:user_id/history', 
  authenticateToken,
  validatePagination,
  validateDateRange,
  async (req, res) => {
    try {
      const { user_id } = req.params;
      const { page = 1, limit = 50, start_date, end_date } = req.query;
      
      // Validate user exists
      const user = await User.findByPk(user_id);
      if (!user) {
        return res.status(404).json({
          error: 'User not found',
          message: 'The specified user does not exist'
        });
      }
      
      const offset = (page - 1) * limit;
      
      const whereClause = { user_id };
      
      if (start_date && end_date) {
        whereClause.transaction_date = {
          [require('sequelize').Op.between]: [new Date(start_date), new Date(end_date)]
        };
      }
      
      const transactions = await StockTransaction.findAndCountAll({
        where: whereClause,
        include: [
          {
            model: Item,
            as: 'item',
            attributes: ['id', 'sku', 'name']
          }
        ],
        limit: parseInt(limit),
        offset: parseInt(offset),
        order: [['transaction_date', 'DESC']]
      });
      
      // Calculate pagination info
      const totalPages = Math.ceil(transactions.count / limit);
      const hasNextPage = page < totalPages;
      const hasPrevPage = page > 1;
      
      res.json({
        user: {
          id: user.id,
          first_name: user.first_name,
          last_name: user.last_name,
          email: user.email
        },
        transactions: transactions.rows,
        pagination: {
          current_page: parseInt(page),
          total_pages: totalPages,
          total_items: transactions.count,
          items_per_page: parseInt(limit),
          has_next_page: hasNextPage,
          has_prev_page: hasPrevPage
        }
      });
    } catch (error) {
      logger.error('Failed to get user transaction history:', error);
      res.status(500).json({
        error: 'Failed to get history',
        message: 'An error occurred while retrieving user transaction history'
      });
    }
  }
);

module.exports = router;
