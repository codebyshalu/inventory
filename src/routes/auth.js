const express = require('express');
const jwt = require('jsonwebtoken');
const rateLimit = require('express-rate-limit');
const { User } = require('../models');
const { authenticateToken, requireAdmin, authRateLimit } = require('../middleware/auth');
const { validateUserRegistration, validateUserLogin, validateUserUpdate } = require('../middleware/validation');
const { auditAction, logAuditAction, captureOldValues } = require('../middleware/audit');
const logger = require('../utils/logger');

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Authentication
 *   description: User authentication and management endpoints
 */

// Apply rate limiting to auth endpoints
router.use(rateLimit(authRateLimit));

/**
 * @swagger
 * /auth/register:
 *   post:
 *     summary: Register new user (Admin only)
 *     description: Create a new user account (requires admin privileges)
 *     tags: [Authentication]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - password
 *               - first_name
 *               - last_name
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *                 description: User email address
 *                 example: "newuser@example.com"
 *               password:
 *                 type: string
 *                 minLength: 8
 *                 description: User password (minimum 8 characters)
 *                 example: "password123"
 *               first_name:
 *                 type: string
 *                 description: User first name
 *                 example: "John"
 *               last_name:
 *                 type: string
 *                 description: User last name
 *                 example: "Doe"
 *               role:
 *                 type: string
 *                 enum: [admin, manager, user]
 *                 default: user
 *                 description: User role
 *                 example: "user"
 *     responses:
 *       201:
 *         description: User registered successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "User registered successfully"
 *                 user:
 *                   $ref: '#/components/schemas/User'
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
 *         description: Forbidden (requires admin role)
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       409:
 *         description: User already exists
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       422:
 *         description: Validation error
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
// User registration (admin only)
router.post('/register', 
  authenticateToken, 
  requireAdmin, 
  validateUserRegistration,
  auditAction('user', 'create'),
  async (req, res) => {
    try {
      const { email, password, first_name, last_name, role = 'user' } = req.body;

      // Check if user already exists
      const existingUser = await User.findOne({ where: { email } });
      if (existingUser) {
        return res.status(409).json({
          error: 'User already exists',
          message: 'A user with this email address already exists'
        });
      }

      // Create new user
      const user = await User.create({
        email,
        password_hash: password, // Will be hashed by model hook
        first_name,
        last_name,
        role
      });

      // Remove password from response
      const userResponse = user.toJSON();
      delete userResponse.password_hash;

      logger.info(`User registered: ${email}`, { userId: user.id, role });

      res.status(201).json({
        message: 'User registered successfully',
        user: userResponse
      });
    } catch (error) {
      logger.error('User registration failed:', error);
      res.status(500).json({
        error: 'Registration failed',
        message: 'An error occurred during user registration'
      });
    }
  },
  logAuditAction
);

/**
 * @swagger
 * /auth/login:
 *   post:
 *     summary: User login
 *     description: Authenticate user and return JWT token
 *     tags: [Authentication]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - password
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *                 description: User email address
 *                 example: "user@example.com"
 *               password:
 *                 type: string
 *                 description: User password
 *                 example: "password123"
 *     responses:
 *       200:
 *         description: Login successful
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "Login successful"
 *                 token:
 *                   type: string
 *                   description: JWT access token
 *                   example: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
 *                 refresh_token:
 *                   type: string
 *                   description: JWT refresh token
 *                   example: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
 *                 user:
 *                   $ref: '#/components/schemas/User'
 *       401:
 *         description: Invalid credentials
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       422:
 *         description: Validation error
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
// User login
router.post('/login', 
  validateUserLogin,
  async (req, res) => {
    try {
      const { email, password } = req.body;

      // Find user by email
      const user = await User.findOne({ where: { email } });
      if (!user || !user.is_active) {
        return res.status(401).json({
          error: 'Invalid credentials',
          message: 'Email or password is incorrect'
        });
      }

      // Check password
      const isValidPassword = await user.checkPassword(password);
      if (!isValidPassword) {
        return res.status(401).json({
          error: 'Invalid credentials',
          message: 'Email or password is incorrect'
        });
      }

      // Generate JWT token
      const token = jwt.sign(
        { 
          userId: user.id, 
          email: user.email, 
          role: user.role 
        },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRES_IN || '24h' }
      );

      // Generate refresh token
      const refreshToken = jwt.sign(
        { userId: user.id },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d' }
      );

      logger.info(`User logged in: ${email}`, { userId: user.id });

      res.json({
        message: 'Login successful',
        user: {
          id: user.id,
          email: user.email,
          first_name: user.first_name,
          last_name: user.last_name,
          role: user.role,
          full_name: user.getFullName()
        },
        token,
        refresh_token: refreshToken,
        expires_in: process.env.JWT_EXPIRES_IN || '24h'
      });
    } catch (error) {
      logger.error('User login failed:', error);
      res.status(500).json({
        error: 'Login failed',
        message: 'An error occurred during login'
      });
    }
  }
);

// Refresh token
router.post('/refresh', async (req, res) => {
  try {
    const { refresh_token } = req.body;

    if (!refresh_token) {
      return res.status(400).json({
        error: 'Refresh token required',
        message: 'Please provide a refresh token'
      });
    }

    // Verify refresh token
    const decoded = jwt.verify(refresh_token, process.env.JWT_SECRET);
    
    // Get user
    const user = await User.findByPk(decoded.userId);
    if (!user || !user.is_active) {
      return res.status(401).json({
        error: 'Invalid refresh token',
        message: 'User not found or account is inactive'
      });
    }

    // Generate new access token
    const newToken = jwt.sign(
      { 
        userId: user.id, 
        email: user.email, 
        role: user.role 
      },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '24h' }
    );

    logger.info(`Token refreshed for user: ${user.email}`, { userId: user.id });

    res.json({
      message: 'Token refreshed successfully',
      token: newToken,
      expires_in: process.env.JWT_EXPIRES_IN || '24h'
    });
  } catch (error) {
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({
        error: 'Invalid refresh token',
        message: 'The provided refresh token is invalid'
      });
    }
    
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        error: 'Refresh token expired',
        message: 'Your refresh token has expired. Please login again'
      });
    }
    
    logger.error('Token refresh failed:', error);
    res.status(500).json({
      error: 'Token refresh failed',
      message: 'An error occurred during token refresh'
    });
  }
});

// Get current user profile
router.get('/profile', 
  authenticateToken,
  async (req, res) => {
    try {
      const user = req.user;
      
      res.json({
        user: {
          id: user.id,
          email: user.email,
          first_name: user.first_name,
          last_name: user.last_name,
          role: user.role,
          full_name: user.getFullName(),
          is_active: user.is_active,
          created_at: user.created_at,
          updated_at: user.updated_at
        }
      });
    } catch (error) {
      logger.error('Failed to get user profile:', error);
      res.status(500).json({
        error: 'Failed to get profile',
        message: 'An error occurred while retrieving user profile'
      });
    }
  }
);

// Update user profile
router.put('/profile', 
  authenticateToken,
  validateUserUpdate,
  captureOldValues('user'),
  auditAction('user', 'update'),
  async (req, res) => {
    try {
      const user = req.user;
      const { first_name, last_name } = req.body;

      // Update user
      await user.update({
        first_name: first_name || user.first_name,
        last_name: last_name || user.last_name
      });

      logger.info(`User profile updated: ${user.email}`, { userId: user.id });

      res.json({
        message: 'Profile updated successfully',
        user: {
          id: user.id,
          email: user.email,
          first_name: user.first_name,
          last_name: user.last_name,
          role: user.role,
          full_name: user.getFullName(),
          is_active: user.is_active,
          updated_at: user.updated_at
        }
      });
    } catch (error) {
      logger.error('Failed to update user profile:', error);
      res.status(500).json({
        error: 'Profile update failed',
        message: 'An error occurred while updating user profile'
      });
    }
  },
  logAuditAction
);

// Update user (admin only)
router.put('/users/:id', 
  authenticateToken, 
  requireAdmin,
  validateUserUpdate,
  captureOldValues('user'),
  auditAction('user', 'update'),
  async (req, res) => {
    try {
      const { id } = req.params;
      const { first_name, last_name, role, is_active } = req.body;

      // Find user
      const user = await User.findByPk(id);
      if (!user) {
        return res.status(404).json({
          error: 'User not found',
          message: 'The specified user does not exist'
        });
      }

      // Prevent admin from deactivating themselves
      if (user.id === req.user.id && is_active === false) {
        return res.status(400).json({
          error: 'Cannot deactivate own account',
          message: 'You cannot deactivate your own admin account'
        });
      }

      // Update user
      await user.update({
        first_name: first_name !== undefined ? first_name : user.first_name,
        last_name: last_name !== undefined ? last_name : user.last_name,
        role: role || user.role,
        is_active: is_active !== undefined ? is_active : user.is_active
      });

      logger.info(`User updated by admin: ${user.email}`, { 
        userId: user.id, 
        updatedBy: req.user.id 
      });

      res.json({
        message: 'User updated successfully',
        user: {
          id: user.id,
          email: user.email,
          first_name: user.first_name,
          last_name: user.last_name,
          role: user.role,
          full_name: user.getFullName(),
          is_active: user.is_active,
          updated_at: user.updated_at
        }
      });
    } catch (error) {
      logger.error('Failed to update user:', error);
      res.status(500).json({
        error: 'User update failed',
        message: 'An error occurred while updating user'
      });
    }
  },
  logAuditAction
);

// Logout (client-side token removal)
router.post('/logout', (req, res) => {
  res.json({
    message: 'Logout successful',
    note: 'Please remove the token from client-side storage'
  });
});

module.exports = router;
