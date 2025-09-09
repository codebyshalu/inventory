const { DataTypes, Model } = require('sequelize');
const { sequelize } = require('../database/connection');

class StockTransaction extends Model {
  // Validate stock-out transaction doesn't exceed available stock
  async validateStockOut() {
    if (this.transaction_type === 'out') {
      const { Item } = require('./index');
      const item = await Item.findByPk(this.item_id);
      if (item) {
        const currentStock = await item.getCurrentStock();
        if (currentStock < this.quantity) {
          throw new Error(`Insufficient stock. Available: ${currentStock}, Requested: ${this.quantity}`);
        }
      }
    }
  }

  // Get transaction summary
  static async getTransactionSummary(itemId, startDate = null, endDate = null) {
    const whereClause = { item_id: itemId };
    
    if (startDate && endDate) {
      whereClause.transaction_date = {
        [DataTypes.Op.between]: [startDate, endDate]
      };
    }
    
    const stockIn = await StockTransaction.sum('quantity', {
      where: {
        ...whereClause,
        transaction_type: 'in'
      }
    });
    
    const stockOut = await StockTransaction.sum('quantity', {
      where: {
        ...whereClause,
        transaction_type: 'out'
      }
    });
    
    return {
      stock_in: stockIn || 0,
      stock_out: stockOut || 0,
      net_change: (stockIn || 0) - (stockOut || 0)
    };
  }

  // Get low stock alerts
  static async getLowStockAlerts() {
    const { Item } = require('./index');
    const items = await Item.findAll({
      where: { is_deleted: false },
      include: [{
        model: require('./Category'),
        as: 'category',
        attributes: ['id', 'name']
      }]
    });
    
    const lowStockItems = [];
    
    for (const item of items) {
      const currentStock = await item.getCurrentStock();
      if (currentStock <= item.minimum_stock) {
        lowStockItems.push({
          item: {
            id: item.id,
            sku: item.sku,
            name: item.name,
            category: item.category
          },
          current_stock: currentStock,
          minimum_stock: item.minimum_stock,
          stock_status: await item.getStockStatus()
        });
      }
    }
    
    return lowStockItems;
  }

  // Get transaction history for an item
  static async getItemTransactionHistory(itemId, options = {}) {
    const { limit = 50, offset = 0, transaction_type, start_date, end_date } = options;
    
    const whereClause = { item_id: itemId };
    
    if (transaction_type) {
      whereClause.transaction_type = transaction_type;
    }
    
    if (start_date && end_date) {
      whereClause.transaction_date = {
        [DataTypes.Op.between]: [start_date, end_date]
      };
    }
    
    return StockTransaction.findAndCountAll({
      where: whereClause,
      include: [{
        model: require('./User'),
        as: 'user',
        attributes: ['id', 'first_name', 'last_name', 'email']
      }],
      limit,
      offset,
      order: [['transaction_date', 'DESC']]
    });
  }
}

StockTransaction.init({
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  item_id: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'items',
      key: 'id'
    },
    validate: {
      notEmpty: true
    }
  },
  user_id: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'users',
      key: 'id'
    },
    validate: {
      notEmpty: true
    }
  },
  transaction_type: {
    type: DataTypes.ENUM('in', 'out'),
    allowNull: false,
    validate: {
      isIn: [['in', 'out']]
    }
  },
  quantity: {
    type: DataTypes.INTEGER,
    allowNull: false,
    validate: {
      min: 1
    }
  },
  reference_number: {
    type: DataTypes.STRING(100),
    allowNull: true,
    validate: {
      len: [1, 100]
    }
  },
  notes: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  transaction_date: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
    allowNull: false
  }
}, {
  sequelize,
  modelName: 'StockTransaction',
  tableName: 'stock_transactions',
  timestamps: true,
  indexes: [
    {
      fields: ['item_id']
    },
    {
      fields: ['user_id']
    },
    {
      fields: ['transaction_date']
    },
    {
      fields: ['transaction_type']
    }
  ],
  hooks: {
    beforeCreate: async (transaction) => {
      await transaction.validateStockOut();
    }
  }
});

module.exports = StockTransaction;
