const { User } = require('./src/models');
const { sequelize } = require('./src/database/connection');

async function createDefaultUsers() {
  try {
    // Connect to database
    await sequelize.authenticate();
    console.log('Database connected successfully.');

    // Create default admin user
    const adminUser = await User.findOrCreate({
      where: { email: 'admin@example.com' },
      defaults: {
        email: 'admin@example.com',
        password_hash: 'Admin123!', // Will be hashed by model hook
        first_name: 'Admin',
        last_name: 'User',
        role: 'admin',
        is_active: true
      }
    });

    if (adminUser[1]) {
      console.log('✅ Admin user created successfully');
    } else {
      console.log('ℹ️ Admin user already exists');
    }

    // Create default regular user
    const regularUser = await User.findOrCreate({
      where: { email: 'user@example.com' },
      defaults: {
        email: 'user@example.com',
        password_hash: 'User123!', // Will be hashed by model hook
        first_name: 'Regular',
        last_name: 'User',
        role: 'user',
        is_active: true
      }
    });

    if (regularUser[1]) {
      console.log('✅ Regular user created successfully');
    } else {
      console.log('ℹ️ Regular user already exists');
    }

    // Create manager user
    const managerUser = await User.findOrCreate({
      where: { email: 'manager@example.com' },
      defaults: {
        email: 'manager@example.com',
        password_hash: 'Manager123!', // Will be hashed by model hook
        first_name: 'Manager',
        last_name: 'User',
        role: 'manager',
        is_active: true
      }
    });

    if (managerUser[1]) {
      console.log('✅ Manager user created successfully');
    } else {
      console.log('ℹ️ Manager user already exists');
    }

    console.log('\n🎉 Default users setup completed!');
    console.log('\n📋 Login Credentials:');
    console.log('Admin: admin@example.com / Admin123!');
    console.log('Manager: manager@example.com / Manager123!');
    console.log('User: user@example.com / User123!');

  } catch (error) {
    console.error('❌ Error creating default users:', error);
  } finally {
    await sequelize.close();
  }
}

createDefaultUsers();
