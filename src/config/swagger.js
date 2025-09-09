const swaggerJsdoc = require('swagger-jsdoc');
const swaggerUi = require('swagger-ui-express');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Inventory Management API',
      version: '1.0.0',
      description: 'A comprehensive RESTful API for inventory management with user authentication, category management, item tracking, stock transactions, and audit logging.',
      contact: {
        name: 'Product Team',
        email: 'support@inventory-api.com'
      },
      license: {
        name: 'MIT',
        url: 'https://opensource.org/licenses/MIT'
      }
    },
    servers: [
      {
        url: 'http://localhost:3000/api',
        description: 'Development server'
      },
      {
        url: 'https://api.inventory-management.com/api',
        description: 'Production server'
      }
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          description: 'JWT token for authentication'
        }
      },
      schemas: {
        User: {
          type: 'object',
          properties: {
            id: { type: 'string', format: 'uuid', description: 'Unique user identifier' },
            email: { type: 'string', format: 'email', description: 'User email address' },
            first_name: { type: 'string', description: 'User first name' },
            last_name: { type: 'string', description: 'User last name' },
            role: { type: 'string', enum: ['admin', 'manager', 'user'], description: 'User role' },
            is_active: { type: 'boolean', description: 'Whether user account is active' },
            created_at: { type: 'string', format: 'date-time', description: 'Account creation timestamp' },
            updated_at: { type: 'string', format: 'date-time', description: 'Last update timestamp' }
          },
          required: ['email', 'role']
        },
        Category: {
          type: 'object',
          properties: {
            id: { type: 'string', format: 'uuid', description: 'Unique category identifier' },
            name: { type: 'string', description: 'Category name' },
            description: { type: 'string', description: 'Category description' },
            parent_id: { type: 'string', format: 'uuid', description: 'Parent category ID for hierarchical structure' },
            metadata: { type: 'object', description: 'Additional category metadata' },
            created_at: { type: 'string', format: 'date-time', description: 'Category creation timestamp' },
            updated_at: { type: 'string', format: 'date-time', description: 'Last update timestamp' }
          },
          required: ['name']
        },
        Item: {
          type: 'object',
          properties: {
            id: { type: 'string', format: 'uuid', description: 'Unique item identifier' },
            sku: { type: 'string', description: 'Stock Keeping Unit (unique identifier)' },
            name: { type: 'string', description: 'Item name' },
            description: { type: 'string', description: 'Item description' },
            category_id: { type: 'string', format: 'uuid', description: 'Associated category ID' },
            price: { type: 'number', format: 'decimal', description: 'Item price' },
            minimum_stock: { type: 'integer', description: 'Minimum stock level for low stock alerts' },
            image_url: { type: 'string', format: 'uri', description: 'Item image URL' },
            metadata: { type: 'object', description: 'Additional item metadata' },
            is_deleted: { type: 'boolean', description: 'Soft delete flag' },
            created_at: { type: 'string', format: 'date-time', description: 'Item creation timestamp' },
            updated_at: { type: 'string', format: 'date-time', description: 'Last update timestamp' }
          },
          required: ['sku', 'name', 'category_id']
        },
        StockTransaction: {
          type: 'object',
          properties: {
            id: { type: 'string', format: 'uuid', description: 'Unique transaction identifier' },
            item_id: { type: 'string', format: 'uuid', description: 'Associated item ID' },
            user_id: { type: 'string', format: 'uuid', description: 'User who performed the transaction' },
            transaction_type: { type: 'string', enum: ['in', 'out'], description: 'Stock movement type' },
            quantity: { type: 'integer', minimum: 1, description: 'Quantity moved' },
            reference_number: { type: 'string', description: 'External reference number' },
            notes: { type: 'string', description: 'Transaction notes' },
            transaction_date: { type: 'string', format: 'date-time', description: 'Transaction timestamp' },
            created_at: { type: 'string', format: 'date-time', description: 'Record creation timestamp' }
          },
          required: ['item_id', 'transaction_type', 'quantity']
        },
        AuditLog: {
          type: 'object',
          properties: {
            id: { type: 'string', format: 'uuid', description: 'Unique audit log identifier' },
            user_id: { type: 'string', format: 'uuid', description: 'User who performed the action' },
            entity_type: { type: 'string', description: 'Type of entity being audited' },
            entity_id: { type: 'string', format: 'uuid', description: 'ID of the audited entity' },
            action: { type: 'string', enum: ['create', 'update', 'delete'], description: 'Action performed' },
            old_values: { type: 'object', description: 'Previous values before change' },
            new_values: { type: 'object', description: 'New values after change' },
            ip_address: { type: 'string', format: 'ip', description: 'IP address of the request' },
            user_agent: { type: 'string', description: 'User agent string' },
            created_at: { type: 'string', format: 'date-time', description: 'Audit log creation timestamp' }
          },
          required: ['entity_type', 'entity_id', 'action']
        },
        Error: {
          type: 'object',
          properties: {
            error: { type: 'string', description: 'Error type' },
            message: { type: 'string', description: 'Human-readable error message' },
            details: { type: 'array', items: { type: 'object' }, description: 'Validation error details' }
          }
        },
        Pagination: {
          type: 'object',
          properties: {
            current_page: { type: 'integer', description: 'Current page number' },
            total_pages: { type: 'integer', description: 'Total number of pages' },
            total_items: { type: 'integer', description: 'Total number of items' },
            items_per_page: { type: 'integer', description: 'Number of items per page' },
            has_next_page: { type: 'boolean', description: 'Whether there is a next page' },
            has_prev_page: { type: 'boolean', description: 'Whether there is a previous page' }
          }
        }
      }
    },
    security: [
      {
        bearerAuth: []
      }
    ]
  },
  apis: ['./src/routes/*.js', './src/server.js']
};

const specs = swaggerJsdoc(options);

module.exports = {
  serve: swaggerUi.serve,
  setup: swaggerUi.setup(specs, {
    explorer: true,
    customCss: '.swagger-ui .topbar { display: none }',
    customSiteTitle: 'Inventory Management API Documentation',
    customfavIcon: '/favicon.ico',
    swaggerOptions: {
      docExpansion: 'list',
      filter: true,
      showRequestHeaders: true,
      tryItOutEnabled: true
    }
  })
};
