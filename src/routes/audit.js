const express = require('express');
const { AuditLog } = require('../models');
const { authenticateToken, requireManager } = require('../middleware/auth');
const { 
  validatePagination,
  validateDateRange
} = require('../middleware/validation');
const logger = require('../utils/logger');

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Audit
 *   description: Audit log management endpoints
 */

/**
 * @swagger
 * /audit:
 *   get:
 *     summary: Get all audit logs
 *     description: Retrieve audit logs with pagination, filtering, and sorting (Manager/Admin only)
 *     tags: [Audit]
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
 *         name: entity_type
 *         schema:
 *           type: string
 *           enum: [user, category, item, transaction]
 *         description: Filter by entity type
 *       - in: query
 *         name: entity_id
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Filter by entity ID
 *       - in: query
 *         name: action
 *         schema:
 *           type: string
 *           enum: [create, update, delete]
 *         description: Filter by action type
 *       - in: query
 *         name: user_id
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Filter by user ID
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
 *           enum: [created_at, action, entity_type]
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
 *         description: Audit logs retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 audit_logs:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/AuditLog'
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
 *       403:
 *         description: Forbidden (requires manager/admin role)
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
// Get all audit logs with pagination and filtering
router.get('/', 
  authenticateToken, 
  requireManager,
  validatePagination,
  validateDateRange,
  async (req, res) => {
    try {
      const { 
        page = 1, 
        limit = 50, 
        entity_type, 
        entity_id, 
        action,
        user_id,
        start_date,
        end_date,
        sort_by = 'created_at',
        sort_order = 'DESC'
      } = req.query;
      
      const offset = (page - 1) * limit;
      
      // Build where clause
      const whereClause = {};
      
      if (entity_type) {
        whereClause.entity_type = entity_type;
      }
      
      if (entity_id) {
        whereClause.entity_id = entity_id;
      }
      
      if (action) {
        whereClause.action = action;
      }
      
      if (user_id) {
        whereClause.user_id = user_id;
      }
      
      if (start_date && end_date) {
        whereClause.created_at = {
          [require('sequelize').Op.between]: [new Date(start_date), new Date(end_date)]
        };
      }
      
      // Get audit logs
      const auditLogs = await AuditLog.findAndCountAll({
        where: whereClause,
        include: [{
          model: require('../models/User'),
          as: 'user',
          attributes: ['id', 'first_name', 'last_name', 'email']
        }],
        limit: parseInt(limit),
        offset: parseInt(offset),
        order: [[sort_by, sort_order.toUpperCase()]]
      });
      
      // Calculate pagination info
      const totalPages = Math.ceil(auditLogs.count / limit);
      const hasNextPage = page < totalPages;
      const hasPrevPage = page > 1;
      
      res.json({
        audit_logs: auditLogs.rows,
        pagination: {
          current_page: parseInt(page),
          total_pages: totalPages,
          total_items: auditLogs.count,
          items_per_page: parseInt(limit),
          has_next_page: hasNextPage,
          has_prev_page: hasPrevPage
        }
      });
    } catch (error) {
      logger.error('Failed to get audit logs:', error);
      res.status(500).json({
        error: 'Failed to get audit logs',
        message: 'An error occurred while retrieving audit logs'
      });
    }
  }
);

// Get specific audit log entry
router.get('/:id', 
  authenticateToken, 
  requireManager,
  async (req, res) => {
    try {
      const { id } = req.params;
      
      const auditLog = await AuditLog.findByPk(id, {
        include: [{
          model: require('../models/User'),
          as: 'user',
          attributes: ['id', 'first_name', 'last_name', 'email']
        }]
      });
      
      if (!auditLog) {
        return res.status(404).json({
          error: 'Audit log not found',
          message: 'The specified audit log entry does not exist'
        });
      }
      
      res.json({
        audit_log: auditLog
      });
    } catch (error) {
      logger.error('Failed to get audit log:', error);
      res.status(500).json({
        error: 'Failed to get audit log',
        message: 'An error occurred while retrieving the audit log'
      });
    }
  }
);

// Get audit trail for a specific entity
router.get('/entity/:entity_type/:entity_id', 
  authenticateToken, 
  requireManager,
  validatePagination,
  validateDateRange,
  async (req, res) => {
    try {
      const { entity_type, entity_id } = req.params;
      const { page = 1, limit = 50, action, start_date, end_date } = req.query;
      
      const offset = (page - 1) * limit;
      
      const result = await AuditLog.getEntityAuditTrail(entity_type, entity_id, {
        limit: parseInt(limit),
        offset: parseInt(offset),
        action,
        start_date: start_date ? new Date(start_date) : null,
        end_date: end_date ? new Date(end_date) : null
      });
      
      // Calculate pagination info
      const totalPages = Math.ceil(result.count / limit);
      const hasNextPage = page < totalPages;
      const hasPrevPage = page > 1;
      
      res.json({
        entity: {
          type: entity_type,
          id: entity_id
        },
        audit_trail: result.rows,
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
      logger.error('Failed to get entity audit trail:', error);
      res.status(500).json({
        error: 'Failed to get audit trail',
        message: 'An error occurred while retrieving the entity audit trail'
      });
    }
  }
);

// Get user activity summary
router.get('/user/:user_id/activity', 
  authenticateToken, 
  requireManager,
  validateDateRange,
  async (req, res) => {
    try {
      const { user_id } = req.params;
      const { start_date, end_date } = req.query;
      
      // Validate user exists
      const user = await require('../models/User').findByPk(user_id);
      if (!user) {
        return res.status(404).json({
          error: 'User not found',
          message: 'The specified user does not exist'
        });
      }
      
      const activitySummary = await AuditLog.getUserActivitySummary(user_id, {
        start_date: start_date ? new Date(start_date) : null,
        end_date: end_date ? new Date(end_date) : null
      });
      
      res.json({
        user: {
          id: user.id,
          first_name: user.first_name,
          last_name: user.last_name,
          email: user.email
        },
        activity_summary: activitySummary,
        date_range: {
          start_date: start_date || null,
          end_date: end_date || null
        }
      });
    } catch (error) {
      logger.error('Failed to get user activity summary:', error);
      res.status(500).json({
        error: 'Failed to get activity summary',
        message: 'An error occurred while retrieving the user activity summary'
      });
    }
  }
);

// Get system activity summary
router.get('/stats/system-activity', 
  authenticateToken, 
  requireManager,
  validateDateRange,
  async (req, res) => {
    try {
      const { start_date, end_date, entity_type } = req.query;
      
      const systemActivity = await AuditLog.getSystemActivitySummary({
        start_date: start_date ? new Date(start_date) : null,
        end_date: end_date ? new Date(end_date) : null,
        entity_type
      });
      
      res.json({
        system_activity: systemActivity,
        date_range: {
          start_date: start_date || null,
          end_date: end_date || null
        },
        entity_type: entity_type || 'all'
      });
    } catch (error) {
      logger.error('Failed to get system activity summary:', error);
      res.status(500).json({
        error: 'Failed to get system activity',
        message: 'An error occurred while retrieving the system activity summary'
      });
    }
  }
);

// Get audit log statistics
router.get('/stats/overview', 
  authenticateToken, 
  requireManager,
  validateDateRange,
  async (req, res) => {
    try {
      const { start_date, end_date } = req.query;
      
      const whereClause = {};
      
      if (start_date && end_date) {
        whereClause.created_at = {
          [require('sequelize').Op.between]: [new Date(start_date), new Date(end_date)]
        };
      }
      
      // Get total audit logs
      const totalLogs = await AuditLog.count({ where: whereClause });
      
      // Get logs by action
      const createLogs = await AuditLog.count({
        where: { ...whereClause, action: 'create' }
      });
      
      const updateLogs = await AuditLog.count({
        where: { ...whereClause, action: 'update' }
      });
      
      const deleteLogs = await AuditLog.count({
        where: { ...whereClause, action: 'delete' }
      });
      
      // Get logs by entity type
      const entityTypeStats = await AuditLog.findAll({
        where: whereClause,
        attributes: [
          'entity_type',
          [require('sequelize').fn('COUNT', require('sequelize').col('id')), 'count']
        ],
        group: ['entity_type'],
        order: [[require('sequelize').fn('COUNT', require('sequelize').col('id')), 'DESC']]
      });
      
      // Get recent audit logs
      const recentLogs = await AuditLog.findAll({
        where: whereClause,
        include: [{
          model: require('../models/User'),
          as: 'user',
          attributes: ['id', 'first_name', 'last_name']
        }],
        order: [['created_at', 'DESC']],
        limit: 10
      });
      
      res.json({
        total_logs: totalLogs,
        action_breakdown: {
          create: createLogs,
          update: updateLogs,
          delete: deleteLogs
        },
        entity_type_stats: entityTypeStats,
        recent_logs: recentLogs,
        date_range: {
          start_date: start_date || null,
          end_date: end_date || null
        }
      });
    } catch (error) {
      logger.error('Failed to get audit log statistics:', error);
      res.status(500).json({
        error: 'Failed to get statistics',
        message: 'An error occurred while retrieving audit log statistics'
      });
    }
  }
);

// Clean old audit logs (admin only)
router.delete('/cleanup', 
  authenticateToken, 
  requireManager,
  async (req, res) => {
    try {
      const { days_to_keep = 365 } = req.query;
      
      if (days_to_keep < 30) {
        return res.status(400).json({
          error: 'Invalid retention period',
          message: 'Days to keep must be at least 30 days'
        });
      }
      
      const deletedCount = await AuditLog.cleanOldLogs(parseInt(days_to_keep));
      
      logger.info(`Audit log cleanup completed: ${deletedCount} old logs removed`, {
        daysToKeep: days_to_keep,
        deletedCount,
        userId: req.user.id
      });
      
      res.json({
        message: 'Audit log cleanup completed successfully',
        deleted_count: deletedCount,
        retention_period_days: parseInt(days_to_keep)
      });
    } catch (error) {
      logger.error('Failed to cleanup audit logs:', error);
      res.status(500).json({
        error: 'Cleanup failed',
        message: 'An error occurred while cleaning up old audit logs'
      });
    }
  }
);

module.exports = router;
