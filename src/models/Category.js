const { DataTypes, Model } = require('sequelize');
const { sequelize } = require('../database/connection');

class Category extends Model {
  // Get full category path
  async getFullPath() {
    if (!this.parent_id) {
      return this.name;
    }
    
    const parent = await Category.findByPk(this.parent_id);
    if (parent) {
      const parentPath = await parent.getFullPath();
      return `${parentPath} > ${this.name}`;
    }
    
    return this.name;
  }

  // Get all child categories
  async getChildren() {
    return Category.findAll({
      where: { parent_id: this.id }
    });
  }

  // Get all descendant categories
  async getDescendants() {
    const children = await this.getChildren();
    let descendants = [...children];
    
    for (const child of children) {
      const childDescendants = await child.getDescendants();
      descendants = [...descendants, ...childDescendants];
    }
    
    return descendants;
  }

  // Check if category has children
  async hasChildren() {
    const count = await Category.count({
      where: { parent_id: this.id }
    });
    return count > 0;
  }

  // Check if category can be deleted
  async canBeDeleted() {
    const { Item } = require('./index');
    const itemCount = await Item.count({
      where: { category_id: this.id, is_deleted: false }
    });
    return itemCount === 0;
  }
}

Category.init({
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  name: {
    type: DataTypes.STRING(255),
    allowNull: false,
    unique: true,
    validate: {
      notEmpty: true,
      len: [1, 255]
    }
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  parent_id: {
    type: DataTypes.UUID,
    allowNull: true,
    references: {
      model: 'categories',
      key: 'id'
    },
    validate: {
      async isValidParent(value) {
        if (value && value === this.id) {
          throw new Error('Category cannot be its own parent');
        }
      }
    }
  },
  metadata: {
    type: DataTypes.JSONB,
    allowNull: true,
    defaultValue: {}
  }
}, {
  sequelize,
  modelName: 'Category',
  tableName: 'categories',
  timestamps: true,
  indexes: [
    {
      unique: true,
      fields: ['name']
    },
    {
      fields: ['parent_id']
    }
  ]
});

module.exports = Category;
