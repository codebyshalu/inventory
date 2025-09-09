const express = require('express');
const { Category } = require('../models');
const { authenticateToken, requireManager } = require('../middleware/auth');
const { 
  validateCategoryCreation, 
  validateCategoryUpdate, 
  validateCategoryId,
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
 *   name: Categories
 *   description: Category management endpoints
 */

/**
 * @swagger
 * /categories:
 *   get:
 *     summary: Get all categories
 *     description: Retrieve categories with pagination, filtering, and optional includes
 *     tags: [Categories]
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
 *         description: Search term for category name or description
 *       - in: query
 *         name: parent_id
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Filter by parent category ID
 *       - in: query
 *         name: include_children
 *         schema:
 *           type: boolean
 *           default: false
 *         description: Include child categories in response
 *     responses:
 *       200:
 *         description: Categories retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 categories:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Category'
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
// Get all categories with pagination and optional filtering
router.get('/', 
  validatePagination,
  async (req, res) => {
    try {
      const { page = 1, limit = 50, search, parent_id, include_children = false } = req.query;
      const offset = (page - 1) * limit;
      
      const whereClause = {};
      
      // Search filter
      if (search) {
        whereClause[require('sequelize').Op.or] = [
          { name: { [require('sequelize').Op.iLike]: `%${search}%` } },
          { description: { [require('sequelize').Op.iLike]: `%${search}%` } }
        ];
      }
      
      // Parent filter
      if (parent_id) {
        whereClause.parent_id = parent_id;
      }
      
      // Get categories
      const categories = await Category.findAndCountAll({
        where: whereClause,
        limit: parseInt(limit),
        offset: parseInt(offset),
        order: [['name', 'ASC']],
        include: include_children === 'true' ? [{
          model: Category,
          as: 'children',
          attributes: ['id', 'name', 'description']
        }] : []
      });
      
      // Calculate pagination info
      const totalPages = Math.ceil(categories.count / limit);
      const hasNextPage = page < totalPages;
      const hasPrevPage = page > 1;
      
      res.json({
        categories: categories.rows,
        pagination: {
          current_page: parseInt(page),
          total_pages: totalPages,
          total_items: categories.count,
          items_per_page: parseInt(limit),
          has_next_page: hasNextPage,
          has_prev_page: hasPrevPage
        }
      });
    } catch (error) {
      logger.error('Failed to get categories:', error);
      res.status(500).json({
        error: 'Failed to get categories',
        message: 'An error occurred while retrieving categories'
      });
    }
  }
);

// Get category by ID
router.get('/:id', 
  validateCategoryId,
  async (req, res) => {
    try {
      const { id } = req.params;
      const { include_children = false, include_items = false } = req.query;
      
      const includeOptions = [];
      
      if (include_children === 'true') {
        includeOptions.push({
          model: Category,
          as: 'children',
          attributes: ['id', 'name', 'description']
        });
      }
      
      if (include_items === 'true') {
        const { Item } = require('../models');
        includeOptions.push({
          model: Item,
          as: 'items',
          where: { is_deleted: false },
          attributes: ['id', 'sku', 'name', 'price'],
          required: false
        });
      }
      
      const category = await Category.findByPk(id, {
        include: includeOptions
      });
      
      if (!category) {
        return res.status(404).json({
          error: 'Category not found',
          message: 'The specified category does not exist'
        });
      }
      
      // Get full category path
      const fullPath = await category.getFullPath();
      
      res.json({
        category: {
          ...category.toJSON(),
          full_path: fullPath
        }
      });
    } catch (error) {
      logger.error('Failed to get category:', error);
      res.status(500).json({
        error: 'Failed to get category',
        message: 'An error occurred while retrieving the category'
      });
    }
  }
);

// Create new category
router.post('/', 
  authenticateToken, 
  requireManager,
  validateCategoryCreation,
  auditAction('category', 'create'),
  async (req, res) => {
    try {
      const { name, description, parent_id, metadata } = req.body;
      
      // Check if category name already exists
      const existingCategory = await Category.findOne({ where: { name } });
      if (existingCategory) {
        return res.status(409).json({
          error: 'Category already exists',
          message: 'A category with this name already exists'
        });
      }
      
      // Validate parent category if provided
      if (parent_id) {
        const parentCategory = await Category.findByPk(parent_id);
        if (!parentCategory) {
          return res.status(400).json({
            error: 'Invalid parent category',
            message: 'The specified parent category does not exist'
          });
        }
      }
      
      // Create category
      const category = await Category.create({
        name,
        description,
        parent_id,
        metadata: metadata || {}
      });
      
      logger.info(`Category created: ${name}`, { 
        categoryId: category.id, 
        userId: req.user.id 
      });
      
      res.status(201).json({
        message: 'Category created successfully',
        category
      });
    } catch (error) {
      logger.error('Failed to create category:', error);
      res.status(500).json({
        error: 'Category creation failed',
        message: 'An error occurred while creating the category'
      });
    }
  },
  logAuditAction
);

// Update category
router.put('/:id', 
  authenticateToken, 
  requireManager,
  validateCategoryUpdate,
  captureOldValues('category'),
  auditAction('category', 'update'),
  async (req, res) => {
    try {
      const { id } = req.params;
      const { name, description, parent_id, metadata } = req.body;
      
      // Find category
      const category = await Category.findByPk(id);
      if (!category) {
        return res.status(404).json({
          error: 'Category not found',
          message: 'The specified category does not exist'
        });
      }
      
      // Check if new name conflicts with existing category
      if (name && name !== category.name) {
        const existingCategory = await Category.findOne({ where: { name } });
        if (existingCategory) {
          return res.status(409).json({
            error: 'Category name conflict',
            message: 'A category with this name already exists'
          });
        }
      }
      
      // Validate parent category if provided
      if (parent_id && parent_id !== category.parent_id) {
        if (parent_id === id) {
          return res.status(400).json({
            error: 'Invalid parent category',
            message: 'A category cannot be its own parent'
          });
        }
        
        const parentCategory = await Category.findByPk(parent_id);
        if (!parentCategory) {
          return res.status(400).json({
            error: 'Invalid parent category',
            message: 'The specified parent category does not exist'
          });
        }
        
        // Check for circular references
        const descendants = await category.getDescendants();
        if (descendants.some(desc => desc.id === parent_id)) {
          return res.status(400).json({
            error: 'Circular reference',
            message: 'Cannot set a descendant category as parent'
          });
        }
      }
      
      // Update category
      await category.update({
        name: name || category.name,
        description: description !== undefined ? description : category.description,
        parent_id: parent_id !== undefined ? parent_id : category.parent_id,
        metadata: metadata || category.metadata
      });
      
      logger.info(`Category updated: ${category.name}`, { 
        categoryId: category.id, 
        userId: req.user.id 
      });
      
      res.json({
        message: 'Category updated successfully',
        category
      });
    } catch (error) {
      logger.error('Failed to update category:', error);
      res.status(500).json({
        error: 'Category update failed',
        message: 'An error occurred while updating the category'
      });
    }
  },
  logAuditAction
);

// Delete category
router.delete('/:id', 
  authenticateToken, 
  requireManager,
  validateCategoryId,
  auditAction('category', 'delete'),
  async (req, res) => {
    try {
      const { id } = req.params;
      
      // Find category
      const category = await Category.findByPk(id);
      if (!category) {
        return res.status(404).json({
          error: 'Category not found',
          message: 'The specified category does not exist'
        });
      }
      
      // Check if category can be deleted
      const canBeDeleted = await category.canBeDeleted();
      if (!canBeDeleted) {
        return res.status(400).json({
          error: 'Cannot delete category',
          message: 'Cannot delete category that has associated items or child categories'
        });
      }
      
      // Check if category has children
      const hasChildren = await category.hasChildren();
      if (hasChildren) {
        return res.status(400).json({
          error: 'Cannot delete category',
          message: 'Cannot delete category that has child categories'
        });
      }
      
      // Delete category
      await category.destroy();
      
      logger.info(`Category deleted: ${category.name}`, { 
        categoryId: category.id, 
        userId: req.user.id 
      });
      
      res.json({
        message: 'Category deleted successfully'
      });
    } catch (error) {
      logger.error('Failed to delete category:', error);
      res.status(500).json({
        error: 'Category deletion failed',
        message: 'An error occurred while deleting the category'
      });
    }
  },
  logAuditAction
);

// Get category tree (hierarchical structure)
router.get('/tree/hierarchy', async (req, res) => {
  try {
    // Get all root categories (no parent)
    const rootCategories = await Category.findAll({
      where: { parent_id: null },
      include: [{
        model: Category,
        as: 'children',
        attributes: ['id', 'name', 'description'],
        include: [{
          model: Category,
          as: 'children',
          attributes: ['id', 'name', 'description']
        }]
      }],
      order: [['name', 'ASC']]
    });
    
    res.json({
      categories: rootCategories
    });
  } catch (error) {
    logger.error('Failed to get category tree:', error);
    res.status(500).json({
      error: 'Failed to get category tree',
      message: 'An error occurred while retrieving the category hierarchy'
    });
  }
});

// Get category statistics
router.get('/stats/overview', async (req, res) => {
  try {
    const totalCategories = await Category.count();
    const rootCategories = await Category.count({ where: { parent_id: null } });
    const childCategories = totalCategories - rootCategories;
    
    // Get categories with most items
    const { Item } = require('../models');
    const categoriesWithItems = await Category.findAll({
      attributes: [
        'id',
        'name',
        [require('sequelize').fn('COUNT', require('sequelize').col('items.id')), 'item_count']
      ],
      include: [{
        model: Item,
        as: 'items',
        attributes: [],
        where: { is_deleted: false }
      }],
      group: ['Category.id'],
      order: [[require('sequelize').fn('COUNT', require('sequelize').col('items.id')), 'DESC']],
      limit: 10
    });
    
    res.json({
      total_categories: totalCategories,
      root_categories: rootCategories,
      child_categories: childCategories,
      top_categories_by_items: categoriesWithItems
    });
  } catch (error) {
    logger.error('Failed to get category statistics:', error);
    res.status(500).json({
      error: 'Failed to get category statistics',
      message: 'An error occurred while retrieving category statistics'
    });
  }
});

module.exports = router;
