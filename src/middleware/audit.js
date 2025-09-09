const { AuditLog } = require('../models');
const logger = require('../utils/logger');

// Audit middleware for logging CRUD operations
const auditAction = (entityType, action) => {
  return async (req, res, next) => {
    // Store original response methods
    const originalSend = res.send;
    const originalJson = res.json;
    
    // Override response methods to capture response data
    res.send = function(data) {
      res.locals.responseData = data;
      return originalSend.call(this, data);
    };
    
    res.json = function(data) {
      res.locals.responseData = data;
      return originalJson.call(this, data);
    };
    
    // Store request data for audit logging
    res.locals.auditData = {
      entityType,
      action,
      requestBody: req.body,
      requestParams: req.params,
      requestQuery: req.query,
      ipAddress: req.ip,
      userAgent: req.get('User-Agent')
    };
    
    next();
  };
};

// Post-response audit logging
const logAuditAction = async (req, res, next) => {
  try {
    // Only log if we have audit data and a successful response
    if (res.locals.auditData && res.statusCode >= 200 && res.statusCode < 300) {
      const { entityType, action, requestBody, requestParams, requestQuery, ipAddress, userAgent } = res.locals.auditData;
      
      let entityId = null;
      let oldValues = null;
      let newValues = null;
      
      // Extract entity ID from different sources
      if (requestParams.id) {
        entityId = requestParams.id;
      } else if (res.locals.responseData && res.locals.responseData.id) {
        entityId = res.locals.responseData.id;
      } else if (requestBody.id) {
        entityId = requestBody.id;
      }
      
      // Determine old and new values based on action
      switch (action) {
        case 'create':
          newValues = requestBody;
          break;
        case 'update':
          oldValues = res.locals.oldValues || {};
          newValues = requestBody;
          break;
        case 'delete':
          oldValues = res.locals.oldValues || {};
          break;
      }
      
      // Create audit log entry
      if (entityId) {
        await AuditLog.logAction({
          user_id: req.user ? req.user.id : null,
          entity_type: entityType,
          entity_id: entityId,
          action,
          old_values: oldValues,
          new_values: newValues,
          ip_address: ipAddress,
          user_agent: userAgent
        });
      }
    }
  } catch (error) {
    // Don't let audit logging fail the main operation
    logger.error('Failed to log audit action:', error);
  }
  
  next();
};

// Middleware to capture old values before update
const captureOldValues = (entityType) => {
  return async (req, res, next) => {
    try {
      if (req.method === 'PUT' || req.method === 'PATCH') {
        const { id } = req.params;
        
        // Get the appropriate model based on entity type
        let Model;
        switch (entityType) {
          case 'user':
            Model = require('../models/User');
            break;
          case 'category':
            Model = require('../models/Category');
            break;
          case 'item':
            Model = require('../models/Item');
            break;
          default:
            return next();
        }
        
        // Fetch current values
        const currentEntity = await Model.findByPk(id);
        if (currentEntity) {
          res.locals.oldValues = currentEntity.toJSON();
        }
      }
    } catch (error) {
      logger.error('Failed to capture old values:', error);
    }
    
    next();
  };
};

// Middleware to log specific actions
const logSpecificAction = (entityType, action, getEntityId, getOldValues, getNewValues) => {
  return async (req, res, next) => {
    try {
      const entityId = getEntityId ? getEntityId(req, res) : req.params.id;
      const oldValues = getOldValues ? getOldValues(req, res) : null;
      const newValues = getNewValues ? getNewValues(req, res) : null;
      
      if (entityId) {
        await AuditLog.logAction({
          user_id: req.user ? req.user.id : null,
          entity_type: entityType,
          entity_id: entityId,
          action,
          old_values: oldValues,
          new_values: newValues,
          ip_address: req.ip,
          user_agent: req.get('User-Agent')
        });
      }
    } catch (error) {
      logger.error('Failed to log specific action:', error);
    }
    
    next();
  };
};

module.exports = {
  auditAction,
  logAuditAction,
  captureOldValues,
  logSpecificAction
};
