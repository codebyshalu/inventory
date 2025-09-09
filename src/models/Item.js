const { DataTypes, Model } = require('sequelize');
const { sequelize } = require('../database/connection');

class Item extends Model {
  // Get current stock level
  async getCurrentStock() {
    const { StockTransaction } = require('./index');
    
    const stockIn = await StockTransaction.sum('quantity', {
      where: {
        item_id: this.id,
        transaction_type: 'in'
      }
    });
    
    const stockOut = await StockTransaction.sum('quantity', {
      where: {
        item_id: this.id,
        transaction_type: 'out'
      }
    });
    
    return (stockIn || 0) - (stockOut || 0);
  }

  // Check if item is low on stock
  async isLowStock() {
    const currentStock = await this.getCurrentStock();
    return currentStock <= this.minimum_stock;
  }

  // Get stock status
  async getStockStatus() {
    const currentStock = await this.getCurrentStock();
    
    if (currentStock <= 0) {
      return 'out_of_stock';
    } else if (currentStock <= this.minimum_stock) {
      return 'low_stock';
    } else {
      return 'in_stock';
    }
  }

  // Soft delete item
  async softDelete() {
    this.is_deleted = true;
    return this.save();
  }

  // Restore deleted item
  async restore() {
    this.is_deleted = false;
    return this.save();
  }

  // Get item with category information
  static async findByIdWithCategory(id) {
    return Item.findOne({
      where: { id, is_deleted: false },
      include: [{
        model: require('./Category'),
        as: 'category',
        attributes: ['id', 'name', 'description']
      }]
    });
  }

  // Search items
  static async search(query, options = {}) {
    const { limit = 50, offset = 0, category_id, in_stock_only = false } = options;
    
    const whereClause = {
      is_deleted: false
    };
    
    if (category_id) {
      whereClause.category_id = category_id;
    }
    
    if (query) {
      whereClause[DataTypes.Op.or] = [
        { name: { [DataTypes.Op.iLike]: `%${query}%` } },
        { sku: { [DataTypes.Op.iLike]: `%${query}%` } },
        { description: { [DataTypes.Op.iLike]: `%${query}%` } }
      ];
    }
    
    const items = await Item.findAndCountAll({
      where: whereClause,
      include: [{
        model: require('./Category'),
        as: 'category',
        attributes: ['id', 'name']
      }],
      limit,
      offset,
      order: [['created_at', 'DESC']]
    });
    
    // Add current stock to each item
    for (const item of items.rows) {
      item.dataValues.current_stock = await item.getCurrentStock();
      item.dataValues.stock_status = await item.getStockStatus();
    }
    
    // Filter by stock if requested
    if (in_stock_only) {
      items.rows = items.rows.filter(item => item.dataValues.current_stock > 0);
      items.count = items.rows.length;
    }
    
    return items;
  }
}

Item.init({
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  sku: {
    type: DataTypes.STRING(100),
    allowNull: false,
    unique: true,
    validate: {
      notEmpty: true,
      len: [1, 100]
    }
  },
  name: {
    type: DataTypes.STRING(255),
    allowNull: false,
    validate: {
      notEmpty: true,
      len: [1, 255]
    }
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  category_id: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'categories',
      key: 'id'
    },
    validate: {
      notEmpty: true
    }
  },
  price: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: true,
    validate: {
      min: 0
    }
  },
  minimum_stock: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
    allowNull: false,
    validate: {
      min: 0
    }
  },
  image_url: {
    type: DataTypes.STRING(500),
    allowNull: true,
    validate: {
      isUrl: true
    }
  },
  metadata: {
    type: DataTypes.JSONB,
    allowNull: true,
    defaultValue: {}
  },
  is_deleted: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
    allowNull: false
  }
}, {
  sequelize,
  modelName: 'Item',
  tableName: 'items',
  timestamps: true,
  indexes: [
    {
      unique: true,
      fields: ['sku']
    },
    {
      fields: ['category_id']
    },
    {
      fields: ['is_deleted']
    }
  ]
});

module.exports = Item;
