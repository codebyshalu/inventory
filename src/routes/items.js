const express = require('express');
const { Item, Category } = require('../models');
const { authenticateToken, requireManager } = require('../middleware/auth');
const { 
  validateItemCreation, 
  validateItemUpdate, 
  validateItemId,
  validatePagination 
} = require('../middleware/validation');
const { 
  auditAction, 
  logAuditAction, 
  captureOldValues 
} = require('../middleware/audit');
const logger = require('../utils/logger');

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Items
 *   description: Item management endpoints
 */

/**
 * @swagger
 * /items:
 *   get:
 *     summary: Get all items
 *     description: Retrieve items with pagination, filtering, search, and sorting
 *     tags: [Items]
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
 *         name: search
 *         schema:
 *           type: string
 *         description: Search term for item name, SKU, or description
 *       - in: query
 *         name: category_id
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Filter by category ID
 *       - in: query
 *         name: in_stock_only
 *         schema:
 *           type: boolean
 *           default: false
 *         description: Show only items with stock > 0
 *       - in: query
 *         name: low_stock_only
 *         schema:
 *           type: boolean
 *           default: false
 *         description: Show only items below minimum stock level
 *       - in: query
 *         name: sort_by
 *         schema:
 *           type: string
 *           enum: [name, sku, price, created_at, updated_at]
 *           default: created_at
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
 *         description: Items retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 items:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Item'
 *                 pagination:
 *                   $ref: '#/components/schemas/Pagination'
 *       400:
 *         description: Bad request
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
// Get all items with pagination, filtering, and search
router.get('/', 
  validatePagination,
  async (req, res) => {
    try {
      const { 
        page = 1, 
        limit = 50, 
        search, 
        category_id, 
        in_stock_only = false,
        low_stock_only = false,
        sort_by = 'created_at',
        sort_order = 'DESC'
      } = req.query;
      
      const offset = (page - 1) * limit;
      
      // Build search options
      const searchOptions = {
        limit: parseInt(limit),
        offset: parseInt(offset),
        category_id: category_id || null,
        in_stock_only: in_stock_only === 'true',
        low_stock_only: low_stock_only === 'true'
      };
      
      // Use the search method from the Item model
      const result = await Item.search(search, searchOptions);
      
      // Apply sorting
      if (sort_by && sort_order) {
        const validSortFields = ['name', 'sku', 'price', 'created_at', 'updated_at'];
        const validSortOrders = ['ASC', 'DESC'];
        
        if (validSortFields.includes(sort_by) && validSortOrders.includes(sort_order.toUpperCase())) {
          result.rows.sort((a, b) => {
            let aVal = a[sort_by];
            let bVal = b[sort_by];
            
            if (sort_by === 'price') {
              aVal = parseFloat(aVal) || 0;
              bVal = parseFloat(bVal) || 0;
            }
            
            if (sort_order.toUpperCase() === 'ASC') {
              return aVal > bVal ? 1 : -1;
            } else {
              return aVal < bVal ? 1 : -1;
            }
          });
        }
      }
      
      // Calculate pagination info
      const totalPages = Math.ceil(result.count / limit);
      const hasNextPage = page < totalPages;
      const hasPrevPage = page > 1;
      
      res.json({
        items: result.rows,
        pagination: {
          current_page: parseInt(page),
          total_pages: totalPages,
          total_items: result.count,
          items_per_page: parseInt(limit),
          has_next_page: hasNextPage,
          has_prev_page: hasPrevPage
        }
      });
    } catch (error) {
      logger.error('Failed to get items:', error);
      res.status(500).json({
        error: 'Failed to get items',
        message: 'An error occurred while retrieving items'
      });
    }
  }
);

// Search items endpoint
router.get('/search', 
  validatePagination,
  async (req, res) => {
    try {
      const { 
        q: query, 
        page = 1, 
        limit = 50, 
        category_id,
        in_stock_only = false 
      } = req.query;
      
      if (!query) {
        return res.status(400).json({
          error: 'Search query required',
          message: 'Please provide a search term'
        });
      }
      
      const offset = (page - 1) * limit;
      
      const result = await Item.search(query, {
        limit: parseInt(limit),
        offset: parseInt(offset),
        category_id: category_id || null,
        in_stock_only: in_stock_only === 'true'
      });
      
      // Calculate pagination info
      const totalPages = Math.ceil(result.count / limit);
      const hasNextPage = page < totalPages;
      const hasPrevPage = page > 1;
      
      res.json({
        query,
        items: result.rows,
        pagination: {
          current_page: parseInt(page),
          total_pages: totalPages,
          total_items: result.count,
          items_per_page: parseInt(limit),
          has_next_page: hasNextPage,
          has_prev_page: hasPrevPage
        }
      });
    } catch (error) {
      logger.error('Failed to search items:', error);
      res.status(500).json({
        error: 'Search failed',
        message: 'An error occurred while searching items'
      });
    }
  }
);

// Get item by ID
router.get('/:id', 
  validateItemId,
  async (req, res) => {
    try {
      const { id } = req.params;
      const { include_category = true, include_transactions = false } = req.query;
      
      const includeOptions = [];
      
      if (include_category === 'true') {
        includeOptions.push({
          model: Category,
          as: 'category',
          attributes: ['id', 'name', 'description']
        });
      }
      
      if (include_transactions === 'true') {
        const { StockTransaction } = require('../models');
        includeOptions.push({
          model: StockTransaction,
          as: 'transactions',
          attributes: ['id', 'transaction_type', 'quantity', 'transaction_date', 'notes'],
          order: [['transaction_date', 'DESC']],
          limit: 10
        });
      }
      
      const item = await Item.findByIdWithCategory(id);
      
      if (!item) {
        return res.status(404).json({
          error: 'Item not found',
          message: 'The specified item does not exist'
        });
      }
      
      // Get current stock and status
      const currentStock = await item.getCurrentStock();
      const stockStatus = await item.getStockStatus();
      const isLowStock = await item.isLowStock();
      
      res.json({
        item: {
          ...item.toJSON(),
          current_stock: currentStock,
          stock_status: stockStatus,
          is_low_stock: isLowStock
        }
      });
    } catch (error) {
      logger.error('Failed to get item:', error);
      res.status(500).json({
        error: 'Failed to get item',
        message: 'An error occurred while retrieving the item'
      });
    }
  }
);

// Create new item
router.post('/', 
  authenticateToken, 
  requireManager,
  validateItemCreation,
  auditAction('item', 'create'),
  async (req, res) => {
    try {
      const { 
        sku, 
        name, 
        description, 
        category_id, 
        price, 
        minimum_stock = 0,
        image_url,
        metadata 
      } = req.body;
      
      // Check if SKU already exists
      const existingItem = await Item.findOne({ where: { sku } });
      if (existingItem) {
        return res.status(409).json({
          error: 'SKU already exists',
          message: 'An item with this SKU already exists'
        });
      }
      
      // Validate category exists
      const category = await Category.findByPk(category_id);
      if (!category) {
        return res.status(400).json({
          error: 'Invalid category',
          message: 'The specified category does not exist'
        });
      }
      
      // Create item
      const item = await Item.create({
        sku,
        name,
        description,
        category_id,
        price: price ? parseFloat(price) : null,
        minimum_stock: parseInt(minimum_stock),
        image_url,
        metadata: metadata || {}
      });
      
      logger.info(`Item created: ${name} (${sku})`, { 
        itemId: item.id, 
        userId: req.user.id 
      });
      
      res.status(201).json({
        message: 'Item created successfully',
        item
      });
    } catch (error) {
      logger.error('Failed to create item:', error);
      res.status(500).json({
        error: 'Item creation failed',
        message: 'An error occurred while creating the item'
      });
    }
  },
  logAuditAction
);

// Update item
router.put('/:id', 
  authenticateToken, 
  requireManager,
  validateItemUpdate,
  captureOldValues('item'),
  auditAction('item', 'update'),
  async (req, res) => {
    try {
      const { id } = req.params;
      const { 
        sku, 
        name, 
        description, 
        category_id, 
        price, 
        minimum_stock,
        image_url,
        metadata 
      } = req.body;
      
      // Find item
      const item = await Item.findByPk(id);
      if (!item) {
        return res.status(404).json({
          error: 'Item not found',
          message: 'The specified item does not exist'
        });
      }
      
      // Check if new SKU conflicts with existing item
      if (sku && sku !== item.sku) {
        const existingItem = await Item.findOne({ where: { sku } });
        if (existingItem) {
          return res.status(409).json({
            error: 'SKU conflict',
            message: 'An item with this SKU already exists'
          });
        }
      }
      
      // Validate category if provided
      if (category_id && category_id !== item.category_id) {
        const category = await Category.findByPk(category_id);
        if (!category) {
          return res.status(400).json({
            error: 'Invalid category',
            message: 'The specified category does not exist'
          });
        }
      }
      
      // Update item
      await item.update({
        sku: sku || item.sku,
        name: name || item.name,
        description: description !== undefined ? description : item.description,
        category_id: category_id || item.category_id,
        price: price !== undefined ? parseFloat(price) : item.price,
        minimum_stock: minimum_stock !== undefined ? parseInt(minimum_stock) : item.minimum_stock,
        image_url: image_url !== undefined ? image_url : item.image_url,
        metadata: metadata || item.metadata
      });
      
      logger.info(`Item updated: ${item.name} (${item.sku})`, { 
        itemId: item.id, 
        userId: req.user.id 
      });
      
      res.json({
        message: 'Item updated successfully',
        item
      });
    } catch (error) {
      logger.error('Failed to update item:', error);
      res.status(500).json({
        error: 'Item update failed',
        message: 'An error occurred while updating the item'
      });
    }
  },
  logAuditAction
);

// Delete item (soft delete)
router.delete('/:id', 
  authenticateToken, 
  requireManager,
  validateItemId,
  auditAction('item', 'delete'),
  async (req, res) => {
    try {
      const { id } = req.params;
      
      // Find item
      const item = await Item.findByPk(id);
      if (!item) {
        return res.status(404).json({
          error: 'Item not found',
          message: 'The specified item does not exist'
        });
      }
      
      // Check if item has stock
      const currentStock = await item.getCurrentStock();
      if (currentStock > 0) {
        return res.status(400).json({
          error: 'Cannot delete item',
          message: 'Cannot delete item that has stock. Please adjust stock to zero first.'
        });
      }
      
      // Soft delete item
      await item.softDelete();
      
      logger.info(`Item deleted: ${item.name} (${item.sku})`, { 
        itemId: item.id, 
        userId: req.user.id 
      });
      
      res.json({
        message: 'Item deleted successfully'
      });
    } catch (error) {
      logger.error('Failed to delete item:', error);
      res.status(500).json({
        error: 'Item deletion failed',
        message: 'An error occurred while deleting the item'
      });
    }
  },
  logAuditAction
);

// Get current stock level for item
router.get('/:id/stock', 
  validateItemId,
  async (req, res) => {
    try {
      const { id } = req.params;
      
      const item = await Item.findByPk(id);
      if (!item) {
        return res.status(404).json({
          error: 'Item not found',
          message: 'The specified item does not exist'
        });
      }
      
      const currentStock = await item.getCurrentStock();
      const stockStatus = await item.getStockStatus();
      const isLowStock = await item.isLowStock();
      
      res.json({
        item: {
          id: item.id,
          sku: item.sku,
          name: item.name
        },
        stock: {
          current: currentStock,
          minimum: item.minimum_stock,
          status: stockStatus,
          is_low_stock: isLowStock
        }
      });
    } catch (error) {
      logger.error('Failed to get item stock:', error);
      res.status(500).json({
        error: 'Failed to get stock',
        message: 'An error occurred while retrieving item stock'
      });
    }
  }
);

// Get transaction history for item
router.get('/:id/transactions', 
  validateItemId,
  async (req, res) => {
    try {
      const { id } = req.params;
      const { page = 1, limit = 50, transaction_type, start_date, end_date } = req.query;
      
      const item = await Item.findByPk(id);
      if (!item) {
        return res.status(404).json({
          error: 'Item not found',
          message: 'The specified item does not exist'
        });
      }
      
      const offset = (page - 1) * limit;
      
      const result = await require('../models/StockTransaction').getItemTransactionHistory(id, {
        limit: parseInt(limit),
        offset: parseInt(offset),
        transaction_type,
        start_date: start_date ? new Date(start_date) : null,
        end_date: end_date ? new Date(end_date) : null
      });
      
      // Calculate pagination info
      const totalPages = Math.ceil(result.count / limit);
      const hasNextPage = page < totalPages;
      const hasPrevPage = page > 1;
      
      res.json({
        item: {
          id: item.id,
          sku: item.sku,
          name: item.name
        },
        transactions: result.rows,
        pagination: {
          current_page: parseInt(page),
          total_pages: totalPages,
          total_items: result.count,
          items_per_page: parseInt(limit),
          has_next_page: hasNextPage,
          has_prev_page: hasPrevPage
        }
      });
    } catch (error) {
      logger.error('Failed to get item transactions:', error);
      res.status(500).json({
        error: 'Failed to get transactions',
        message: 'An error occurred while retrieving item transactions'
      });
    }
  }
);

// Get low stock alerts
router.get('/alerts/low-stock', 
  authenticateToken,
  async (req, res) => {
    try {
      const lowStockItems = await require('../models/StockTransaction').getLowStockAlerts();
      
      res.json({
        low_stock_items: lowStockItems,
        total_alerts: lowStockItems.length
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

// Get item statistics
router.get('/stats/overview', async (req, res) => {
  try {
    const totalItems = await Item.count({ where: { is_deleted: false } });
    const activeItems = await Item.count({ where: { is_deleted: false } });
    const deletedItems = await Item.count({ where: { is_deleted: true } });
    
    // Get items by stock status
    const items = await Item.findAll({
      where: { is_deleted: false },
      attributes: ['id']
    });
    
    let outOfStock = 0;
    let lowStock = 0;
    let inStock = 0;
    
    for (const item of items) {
      const stockStatus = await item.getStockStatus();
      switch (stockStatus) {
        case 'out_of_stock':
          outOfStock++;
          break;
        case 'low_stock':
          lowStock++;
          break;
        case 'in_stock':
          inStock++;
          break;
      }
    }
    
    res.json({
      total_items: totalItems,
      active_items: activeItems,
      deleted_items: deletedItems,
      stock_status: {
        out_of_stock: outOfStock,
        low_stock: lowStock,
        in_stock: inStock
      }
    });
  } catch (error) {
    logger.error('Failed to get item statistics:', error);
    res.status(500).json({
      error: 'Failed to get statistics',
      message: 'An error occurred while retrieving item statistics'
    });
  }
});

module.exports = router;
