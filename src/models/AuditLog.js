const { DataTypes, Model } = require('sequelize');
const { sequelize } = require('../database/connection');

class AuditLog extends Model {
  // Create audit log entry
  static async logAction(data) {
    try {
      return await AuditLog.create(data);
    } catch (error) {
      // Don't let audit logging fail the main operation
      console.error('Failed to create audit log:', error);
      return null;
    }
  }

  // Get audit trail for a specific entity
  static async getEntityAuditTrail(entityType, entityId, options = {}) {
    const { limit = 50, offset = 0, action, start_date, end_date } = options;
    
    const whereClause = {
      entity_type: entityType,
      entity_id: entityId
    };
    
    if (action) {
      whereClause.action = action;
    }
    
    if (start_date && end_date) {
      whereClause.created_at = {
        [DataTypes.Op.between]: [start_date, end_date]
      };
    }
    
    return AuditLog.findAndCountAll({
      where: whereClause,
      include: [{
        model: require('./User'),
        as: 'user',
        attributes: ['id', 'first_name', 'last_name', 'email']
      }],
      limit,
      offset,
      order: [['created_at', 'DESC']]
    });
  }

  // Get user activity summary
  static async getUserActivitySummary(userId, options = {}) {
    const { start_date, end_date } = options;
    
    const whereClause = { user_id: userId };
    
    if (start_date && end_date) {
      whereClause.created_at = {
        [DataTypes.Op.between]: [start_date, end_date]
      };
    }
    
    const actions = await AuditLog.findAll({
      where: whereClause,
      attributes: [
        'action',
        'entity_type',
        [sequelize.fn('COUNT', sequelize.col('id')), 'count']
      ],
      group: ['action', 'entity_type'],
      order: [['count', 'DESC']]
    });
    
    return actions;
  }

  // Get system activity summary
  static async getSystemActivitySummary(options = {}) {
    const { start_date, end_date, entity_type } = options;
    
    const whereClause = {};
    
    if (start_date && end_date) {
      whereClause.created_at = {
        [DataTypes.Op.between]: [start_date, end_date]
      };
    }
    
    if (entity_type) {
      whereClause.entity_type = entity_type;
    }
    
    const summary = await AuditLog.findAll({
      where: whereClause,
      attributes: [
        'action',
        'entity_type',
        [sequelize.fn('COUNT', sequelize.col('id')), 'count']
      ],
      group: ['action', 'entity_type'],
      order: [['count', 'DESC']]
    });
    
    return summary;
  }

  // Clean old audit logs (for maintenance)
  static async cleanOldLogs(daysToKeep = 365) {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - daysToKeep);
    
    const deletedCount = await AuditLog.destroy({
      where: {
        created_at: {
          [DataTypes.Op.lt]: cutoffDate
        }
      }
    });
    
    return deletedCount;
  }
}

AuditLog.init({
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  user_id: {
    type: DataTypes.UUID,
    allowNull: true, // Allow null for system-generated logs
    references: {
      model: 'users',
      key: 'id'
    }
  },
  entity_type: {
    type: DataTypes.STRING(50),
    allowNull: false,
    validate: {
      notEmpty: true,
      len: [1, 50]
    }
  },
  entity_id: {
    type: DataTypes.UUID,
    allowNull: false,
    validate: {
      notEmpty: true
    }
  },
  action: {
    type: DataTypes.ENUM('create', 'update', 'delete'),
    allowNull: false,
    validate: {
      isIn: [['create', 'update', 'delete']]
    }
  },
  old_values: {
    type: DataTypes.JSONB,
    allowNull: true
  },
  new_values: {
    type: DataTypes.JSONB,
    allowNull: true
  },
  ip_address: {
    type: DataTypes.INET,
    allowNull: true
  },
  user_agent: {
    type: DataTypes.TEXT,
    allowNull: true
  }
}, {
  sequelize,
  modelName: 'AuditLog',
  tableName: 'audit_logs',
  timestamps: true,
  indexes: [
    {
      fields: ['entity_type', 'entity_id']
    },
    {
      fields: ['user_id']
    },
    {
      fields: ['created_at']
    },
    {
      fields: ['action']
    }
  ]
});

module.exports = AuditLog;
