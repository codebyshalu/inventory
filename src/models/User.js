const { DataTypes, Model } = require('sequelize');
const bcrypt = require('bcryptjs');
const { sequelize } = require('../database/connection');

class User extends Model {
  // Instance method to check password
  async checkPassword(password) {
    return bcrypt.compare(password, this.password_hash);
  }

  // Instance method to hash password
  async hashPassword(password) {
    const saltRounds = parseInt(process.env.BCRYPT_ROUNDS) || 12;
    return bcrypt.hash(password, saltRounds);
  }

  // Get full name
  getFullName() {
    return `${this.first_name || ''} ${this.last_name || ''}`.trim();
  }

  // Check if user has specific role
  hasRole(role) {
    return this.role === role || this.role === 'admin';
  }

  // Check if user is admin
  isAdmin() {
    return this.role === 'admin';
  }

  // Check if user is manager or admin
  isManager() {
    return this.role === 'manager' || this.role === 'admin';
  }
}

User.init({
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  email: {
    type: DataTypes.STRING(255),
    allowNull: false,
    unique: true,
    validate: {
      isEmail: true,
      notEmpty: true
    }
  },
  password_hash: {
    type: DataTypes.STRING(255),
    allowNull: false,
    validate: {
      notEmpty: true
    }
  },
  first_name: {
    type: DataTypes.STRING(100),
    allowNull: true,
    validate: {
      len: [1, 100]
    }
  },
  last_name: {
    type: DataTypes.STRING(100),
    allowNull: true,
    validate: {
      len: [1, 100]
    }
  },
  role: {
    type: DataTypes.ENUM('admin', 'manager', 'user'),
    defaultValue: 'user',
    allowNull: false,
    validate: {
      isIn: [['admin', 'manager', 'user']]
    }
  },
  is_active: {
    type: DataTypes.BOOLEAN,
    defaultValue: true,
    allowNull: false
  }
}, {
  sequelize,
  modelName: 'User',
  tableName: 'users',
  timestamps: true,
  hooks: {
    // Hash password before saving
    beforeSave: async (user) => {
      if (user.changed('password_hash')) {
        // If password_hash is being set directly (e.g., from registration)
        if (user.password_hash && !user.password_hash.startsWith('$2')) {
          user.password_hash = await user.hashPassword(user.password_hash);
        }
      }
    }
  }
});

module.exports = User;
