const User = require('./User');
const Category = require('./Category');
const Item = require('./Item');
const StockTransaction = require('./StockTransaction');
const AuditLog = require('./AuditLog');

// Define associations

// User associations
User.hasMany(StockTransaction, {
  foreignKey: 'user_id',
  as: 'transactions'
});

User.hasMany(AuditLog, {
  foreignKey: 'user_id',
  as: 'audit_logs'
});

// Category associations
Category.hasMany(Item, {
  foreignKey: 'category_id',
  as: 'items'
});

Category.hasMany(Category, {
  foreignKey: 'parent_id',
  as: 'children'
});

Category.belongsTo(Category, {
  foreignKey: 'parent_id',
  as: 'parent'
});

Category.hasMany(AuditLog, {
  foreignKey: 'entity_id',
  as: 'category_audit_logs',
  scope: { entity_type: 'category' }
});

// Item associations
Item.belongsTo(Category, {
  foreignKey: 'category_id',
  as: 'category'
});

Item.hasMany(StockTransaction, {
  foreignKey: 'item_id',
  as: 'transactions'
});

Item.hasMany(AuditLog, {
  foreignKey: 'entity_id',
  as: 'item_audit_logs',
  scope: { entity_type: 'item' }
});

// StockTransaction associations
StockTransaction.belongsTo(Item, {
  foreignKey: 'item_id',
  as: 'item'
});

StockTransaction.belongsTo(User, {
  foreignKey: 'user_id',
  as: 'user'
});

// AuditLog associations
AuditLog.belongsTo(User, {
  foreignKey: 'user_id',
  as: 'user'
});

// Export models
module.exports = {
  User,
  Category,
  Item,
  StockTransaction,
  AuditLog
};
