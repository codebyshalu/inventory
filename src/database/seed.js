const { User, Category, Item, StockTransaction } = require('../models');
const { sequelize } = require('./connection');
const logger = require('../utils/logger');

async function seedDatabase() {
  try {
    logger.info('Starting database seeding...');
    
    // Sync database to create tables if they don't exist
    await sequelize.sync({ force: false });
    logger.info('Database tables synced');
    
    // Check if users already exist
    const existingUsers = await User.count();
    if (existingUsers > 0) {
      logger.info('Users already exist, skipping user creation');
      return;
    }
    
    // Create admin user
    const adminUser = await User.create({
      email: 'admin@inventory.com',
      password_hash: 'Admin123!',
      first_name: 'System',
      last_name: 'Administrator',
      role: 'admin'
    });
    
    logger.info('Admin user created:', adminUser.email);
    
    // Create manager user
    const managerUser = await User.create({
      email: 'manager@inventory.com',
      password_hash: 'Manager123!',
      first_name: 'Inventory',
      last_name: 'Manager',
      role: 'manager'
    });
    
    logger.info('Manager user created:', managerUser.email);
    
    // Create regular user
    const regularUser = await User.create({
      email: 'user@inventory.com',
      password_hash: 'User123!',
      first_name: 'Regular',
      last_name: 'User',
      role: 'user'
    });
    
    logger.info('Regular user created:', regularUser.email);
    
    // Create root categories
    const electronicsCategory = await Category.create({
      name: 'Electronics',
      description: 'Electronic devices and components',
      metadata: { color: '#3B82F6', icon: '💻' }
    });
    
    const clothingCategory = await Category.create({
      name: 'Clothing',
      description: 'Apparel and accessories',
      metadata: { color: '#EF4444', icon: '👕' }
    });
    
    const booksCategory = await Category.create({
      name: 'Books',
      description: 'Books and publications',
      metadata: { color: '#10B981', icon: '📚' }
    });
    
    logger.info('Root categories created');
    
    // Create sub-categories
    const laptopsCategory = await Category.create({
      name: 'Laptops',
      description: 'Portable computers',
      parent_id: electronicsCategory.id,
      metadata: { color: '#6366F1', icon: '💻' }
    });
    
    const smartphonesCategory = await Category.create({
      name: 'Smartphones',
      description: 'Mobile phones',
      parent_id: electronicsCategory.id,
      metadata: { color: '#8B5CF6', icon: '📱' }
    });
    
    const mensClothingCategory = await Category.create({
      name: 'Men\'s Clothing',
      description: 'Clothing for men',
      parent_id: clothingCategory.id,
      metadata: { color: '#F59E0B', icon: '👔' }
    });
    
    const womensClothingCategory = await Category.create({
      name: 'Women\'s Clothing',
      description: 'Clothing for women',
      parent_id: clothingCategory.id,
      metadata: { color: '#EC4899', icon: '👗' }
    });
    
    logger.info('Sub-categories created');
    
    // Create items
    const laptopItem = await Item.create({
      sku: 'LAPTOP-001',
      name: 'MacBook Pro 13"',
      description: 'Apple MacBook Pro 13-inch laptop with M2 chip',
      category_id: laptopsCategory.id,
      price: 1299.99,
      minimum_stock: 5,
      image_url: 'https://example.com/macbook-pro.jpg',
      metadata: { brand: 'Apple', model: 'M2', year: 2023 }
    });
    
    const smartphoneItem = await Item.create({
      sku: 'PHONE-001',
      name: 'iPhone 15 Pro',
      description: 'Apple iPhone 15 Pro with A17 Pro chip',
      category_id: smartphonesCategory.id,
      price: 999.99,
      minimum_stock: 10,
      image_url: 'https://example.com/iphone-15-pro.jpg',
      metadata: { brand: 'Apple', model: '15 Pro', storage: '128GB' }
    });
    
    const shirtItem = await Item.create({
      sku: 'SHIRT-001',
      name: 'Cotton T-Shirt',
      description: 'Premium cotton t-shirt for men',
      category_id: mensClothingCategory.id,
      price: 24.99,
      minimum_stock: 50,
      image_url: 'https://example.com/cotton-tshirt.jpg',
      metadata: { material: 'Cotton', size: 'M', color: 'White' }
    });
    
    const dressItem = await Item.create({
      sku: 'DRESS-001',
      name: 'Summer Dress',
      description: 'Elegant summer dress for women',
      category_id: womensClothingCategory.id,
      price: 89.99,
      minimum_stock: 20,
      image_url: 'https://example.com/summer-dress.jpg',
      metadata: { material: 'Polyester', size: 'S', color: 'Blue' }
    });
    
    const bookItem = await Item.create({
      sku: 'BOOK-001',
      name: 'The Art of Programming',
      description: 'Comprehensive guide to programming',
      category_id: booksCategory.id,
      price: 49.99,
      minimum_stock: 15,
      image_url: 'https://example.com/programming-book.jpg',
      metadata: { author: 'John Doe', isbn: '978-1234567890', pages: 450 }
    });
    
    logger.info('Items created');
    
    // Create stock transactions
    await StockTransaction.create({
      item_id: laptopItem.id,
      user_id: adminUser.id,
      transaction_type: 'in',
      quantity: 20,
      reference_number: 'PO-2024-001',
      notes: 'Initial stock from supplier',
      transaction_date: new Date('2024-01-01')
    });
    
    await StockTransaction.create({
      item_id: smartphoneItem.id,
      user_id: adminUser.id,
      transaction_type: 'in',
      quantity: 50,
      reference_number: 'PO-2024-002',
      notes: 'Bulk order from manufacturer',
      transaction_date: new Date('2024-01-02')
    });
    
    await StockTransaction.create({
      item_id: shirtItem.id,
      user_id: managerUser.id,
      transaction_type: 'in',
      quantity: 100,
      reference_number: 'PO-2024-003',
      notes: 'Seasonal inventory',
      transaction_date: new Date('2024-01-03')
    });
    
    await StockTransaction.create({
      item_id: dressItem.id,
      user_id: managerUser.id,
      transaction_type: 'in',
      quantity: 75,
      reference_number: 'PO-2024-004',
      notes: 'Fashion collection',
      transaction_date: new Date('2024-01-04')
    });
    
    await StockTransaction.create({
      item_id: bookItem.id,
      user_id: regularUser.id,
      transaction_type: 'in',
      quantity: 30,
      reference_number: 'PO-2024-005',
      notes: 'Educational materials',
      transaction_date: new Date('2024-01-05')
    });
    
    // Create some stock-out transactions
    await StockTransaction.create({
      item_id: laptopItem.id,
      user_id: managerUser.id,
      transaction_type: 'out',
      quantity: 3,
      reference_number: 'SALE-2024-001',
      notes: 'Customer sales',
      transaction_date: new Date('2024-01-15')
    });
    
    await StockTransaction.create({
      item_id: smartphoneItem.id,
      user_id: managerUser.id,
      transaction_type: 'out',
      quantity: 8,
      reference_number: 'SALE-2024-002',
      notes: 'Online orders',
      transaction_date: new Date('2024-01-16')
    });
    
    logger.info('Stock transactions created');
    
    logger.info('Database seeding completed successfully!');
    logger.info('Sample data created:');
    logger.info(`- Users: ${await User.count()}`);
    logger.info(`- Categories: ${await Category.count()}`);
    logger.info(`- Items: ${await Item.count()}`);
    logger.info(`- Stock Transactions: ${await StockTransaction.count()}`);
    
    // Display login credentials
    console.log('\n=== Sample Login Credentials ===');
    console.log('Admin User:');
    console.log('  Email: admin@inventory.com');
    console.log('  Password: Admin123!');
    console.log('\nManager User:');
    console.log('  Email: manager@inventory.com');
    console.log('  Password: Manager123!');
    console.log('\nRegular User:');
    console.log('  Email: user@inventory.com');
    console.log('  Password: User123!');
    console.log('\n================================');
    
  } catch (error) {
    logger.error('Database seeding failed:', error);
    throw error;
  }
}

// Run seeding if this file is executed directly
if (require.main === module) {
  seedDatabase()
    .then(() => {
      console.log('Seeding completed successfully!');
      process.exit(0);
    })
    .catch((error) => {
      console.error('Seeding failed:', error);
      process.exit(1);
    });
}

module.exports = { seedDatabase };
