# 🏪 Inventory Management System

A comprehensive, full-stack inventory management solution with a modern Angular frontend and robust Node.js backend API.

## 🚀 Features

### Backend API
- **RESTful API**: Complete CRUD operations for all entities
- **JWT Authentication**: Secure user authentication and authorization
- **Role-Based Access Control**: Admin, Manager, and User roles
- **Real-time Auditing**: Complete audit trail for all operations
- **Data Validation**: Comprehensive input validation and sanitization
- **Rate Limiting**: API protection against abuse
- **Swagger Documentation**: Interactive API documentation

### Frontend Application
- **Modern UI/UX**: Angular Material Design components
- **Responsive Design**: Mobile-first approach with responsive layouts
- **Role-Based Views**: Different interfaces based on user permissions
- **Real-time Updates**: Live data synchronization
- **Advanced Filtering**: Search and filter capabilities
- **Data Visualization**: Charts and statistics dashboard
- **Mobile Optimized**: Touch-friendly interface

### Database
- **PostgreSQL**: Robust relational database
- **Data Integrity**: Foreign key constraints and validation
- **Audit Logging**: Complete change tracking
- **Performance**: Optimized queries and indexing

## 🏗️ Architecture

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Frontend      │    │   Backend API   │    │   Database      │
│   (Angular)     │◄──►│   (Node.js)     │◄──►│   (PostgreSQL)  │
│   Port: 80      │    │   Port: 3000    │    │   Port: 5432    │
└─────────────────┘    └─────────────────┘    └─────────────────┘
```

## 🛠️ Technology Stack

### Backend
- **Runtime**: Node.js 18+
- **Framework**: Express.js
- **Database**: PostgreSQL 15
- **ORM**: Sequelize
- **Authentication**: JWT with refresh tokens
- **Validation**: Joi schema validation
- **Logging**: Winston logger
- **Testing**: Jest

### Frontend
- **Framework**: Angular 16
- **UI Components**: Angular Material
- **Styling**: SCSS with CSS Grid/Flexbox
- **State Management**: RxJS Observables
- **Charts**: Chart.js with ng2-charts
- **Icons**: Material Icons

### Infrastructure
- **Containerization**: Docker & Docker Compose
- **Web Server**: Nginx
- **Database Admin**: Adminer
- **Caching**: Redis (optional)

## 📱 Screens & Features

### Core Modules
1. **Authentication**
   - Login/Logout
   - User registration (Admin only)
   - Password management

2. **Dashboard**
   - Overview statistics
   - Recent activities
   - Quick actions
   - Data visualization

3. **Inventory Management**
   - Item CRUD operations
   - Category management
   - Stock tracking
   - Low stock alerts

4. **Transactions**
   - Stock in/out recording
   - Transaction history
   - Reference tracking
   - Bulk operations

5. **User Management**
   - User administration
   - Role assignment
   - Account status management

6. **Audit & Reports**
   - Activity logging
   - Change tracking
   - Data exports
   - Analytics

## 🚀 Quick Start

### Prerequisites
- Docker and Docker Compose
- Node.js 18+ (for development)
- Git

### 1. Clone Repository
```bash
git clone <repository-url>
cd inventory
```

### 2. Start All Services
```bash
docker-compose -f docker-compose.full.yml up -d
```

### 3. Access Applications
- **Frontend**: http://localhost:80
- **Backend API**: http://localhost:3000
- **API Docs**: http://localhost:3000/api/docs
- **Database Admin**: http://localhost:8080

### 4. Default Credentials
```
Email: admin@example.com
Password: Admin123!
```

## 🔧 Development Setup

### Backend Development
```bash
# Install dependencies
npm install

# Set up environment
cp env.example .env
# Edit .env with your configuration

# Start development server
npm run dev

# Run tests
npm test
```

### Frontend Development
```bash
cd frontend

# Install dependencies
npm install

# Start development server
npm start

# Build for production
npm run build:prod
```

### Database Setup
```bash
# Start PostgreSQL
docker-compose up postgres -d

# Run migrations
npm run migrate

# Seed data
npm run seed
```

## 🐳 Docker Deployment

### Production Deployment
```bash
# Build and start all services
docker-compose -f docker-compose.full.yml up -d --build

# View logs
docker-compose -f docker-compose.full.yml logs -f

# Stop services
docker-compose -f docker-compose.full.yml down
```

### Individual Services
```bash
# Backend only
docker-compose up backend -d

# Frontend only
docker-compose up frontend -d

# Database only
docker-compose up postgres -d
```

## 🔐 Security Features

- **JWT Authentication**: Secure token-based authentication
- **Role-Based Access**: Granular permission control
- **Input Validation**: Comprehensive data sanitization
- **Rate Limiting**: API abuse protection
- **CORS Configuration**: Secure cross-origin requests
- **Audit Logging**: Complete activity tracking
- **Password Security**: Bcrypt hashing with configurable rounds

## 📊 API Endpoints

### Authentication
- `POST /api/auth/login` - User login
- `POST /api/auth/register` - User registration (Admin)
- `POST /api/auth/refresh` - Token refresh
- `POST /api/auth/logout` - User logout

### Items
- `GET /api/items` - List items with pagination
- `POST /api/items` - Create new item
- `GET /api/items/:id` - Get item details
- `PUT /api/items/:id` - Update item
- `DELETE /api/items/:id` - Delete item
- `GET /api/items/low-stock` - Low stock items

### Categories
- `GET /api/categories` - List categories
- `POST /api/categories` - Create category
- `GET /api/categories/:id` - Get category details
- `PUT /api/categories/:id` - Update category
- `DELETE /api/categories/:id` - Delete category
- `GET /api/categories/tree` - Hierarchical view

### Transactions
- `GET /api/transactions` - List transactions
- `POST /api/transactions` - Record transaction
- `GET /api/transactions/:id` - Get transaction details
- `PUT /api/transactions/:id` - Update transaction
- `DELETE /api/transactions/:id` - Delete transaction

### Users
- `GET /api/users` - List users (Admin)
- `POST /api/users` - Create user (Admin)
- `GET /api/users/:id` - Get user details
- `PUT /api/users/:id` - Update user
- `DELETE /api/users/:id` - Delete user (Admin)

### Audit Logs
- `GET /api/audit` - List audit logs
- `GET /api/audit/:id` - Get audit log details

## 🎨 UI/UX Features

### Design System
- **Material Design**: Google's design language
- **Responsive Grid**: CSS Grid and Flexbox layouts
- **Typography**: Roboto font family
- **Color Scheme**: Material Design color palette
- **Icons**: Material Icons throughout

### Responsive Design
- **Mobile First**: Mobile-optimized layouts
- **Breakpoints**: 480px, 768px, 1024px
- **Touch Friendly**: Appropriate touch targets
- **Adaptive Navigation**: Collapsible sidebar

### Accessibility
- **ARIA Labels**: Screen reader support
- **Keyboard Navigation**: Full keyboard accessibility
- **Color Contrast**: WCAG AA compliance
- **Focus Management**: Clear focus indicators

## 📱 Mobile Features

- **Touch Gestures**: Swipe, pinch, tap support
- **Responsive Tables**: Horizontal scrolling on mobile
- **Mobile Navigation**: Collapsible sidebar
- **Touch-friendly Buttons**: Appropriate sizing
- **Offline Ready**: Progressive Web App features

## 🚀 Performance Features

### Backend
- **Connection Pooling**: Database connection optimization
- **Query Optimization**: Efficient database queries
- **Caching**: Redis integration (optional)
- **Compression**: Gzip response compression
- **Rate Limiting**: API performance protection

### Frontend
- **Lazy Loading**: Route-based code splitting
- **Tree Shaking**: Unused code elimination
- **Bundle Optimization**: Webpack optimization
- **Image Optimization**: Responsive images
- **Service Worker**: Offline caching

## 🧪 Testing

### Backend Testing
```bash
# Unit tests
npm test

# Coverage report
npm run test:coverage

# Integration tests
npm run test:integration
```

### Frontend Testing
```bash
cd frontend

# Unit tests
npm test

# E2E tests
npm run e2e

# Code quality
npm run lint
npm run format
```

## 📊 Monitoring & Logging

### Application Logs
- **Access Logs**: HTTP request logging
- **Error Logs**: Application error tracking
- **Audit Logs**: User activity logging
- **Performance Logs**: Response time monitoring

### Health Checks
- **API Health**: `/api/health` endpoint
- **Database Health**: Connection status
- **Service Health**: Docker health checks

## 🔧 Configuration

### Environment Variables
```bash
# Database
DB_HOST=localhost
DB_PORT=5432
DB_NAME=inventory_db
DB_USER=admin
DB_PASSWORD=password

# JWT
JWT_SECRET=your-secret-key
JWT_EXPIRES_IN=24h
JWT_REFRESH_EXPIRES_IN=7d

# Server
PORT=3000
NODE_ENV=development
CORS_ORIGIN=http://localhost:4200

# Security
BCRYPT_ROUNDS=12
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
```

### Database Configuration
```bash
# PostgreSQL settings
POSTGRES_DB=inventory_db
POSTGRES_USER=admin
POSTGRES_PASSWORD=password
POSTGRES_INITDB_ARGS="--encoding=UTF-8 --lc-collate=C --lc-ctype=C"
```

## 🚀 Deployment Options

### 1. Docker Compose (Recommended)
```bash
docker-compose -f docker-compose.full.yml up -d
```

### 2. Individual Docker Containers
```bash
# Build images
docker build -t inventory-backend .
docker build -t inventory-frontend ./frontend

# Run containers
docker run -d --name inventory-backend -p 3000:3000 inventory-backend
docker run -d --name inventory-frontend -p 80:80 inventory-frontend
```

### 3. Production Deployment
```bash
# Use production environment
NODE_ENV=production docker-compose -f docker-compose.full.yml up -d

# With SSL/TLS
docker-compose -f docker-compose.prod.yml up -d
```

## 🔒 Security Considerations

### Production Deployment
- **Change Default Passwords**: Update all default credentials
- **SSL/TLS**: Enable HTTPS for production
- **Environment Variables**: Use secure secret management
- **Firewall Rules**: Restrict database access
- **Regular Updates**: Keep dependencies updated
- **Backup Strategy**: Implement database backups

### API Security
- **Rate Limiting**: Prevent API abuse
- **Input Validation**: Sanitize all inputs
- **CORS Configuration**: Restrict cross-origin requests
- **JWT Security**: Secure token management
- **Audit Logging**: Track all activities

## 📚 API Documentation

### Interactive Documentation
- **Swagger UI**: http://localhost:3000/api/docs
- **API Explorer**: Try endpoints directly
- **Schema Definitions**: Complete data models
- **Authentication**: JWT token integration

### Code Examples
```bash
# Get items with pagination
curl -H "Authorization: Bearer <token>" \
     "http://localhost:3000/api/items?page=1&limit=10"

# Create new item
curl -X POST -H "Authorization: Bearer <token>" \
     -H "Content-Type: application/json" \
     -d '{"sku":"ITEM001","name":"Sample Item","category_id":"uuid"}' \
     "http://localhost:3000/api/items"
```

## 🤝 Contributing

1. **Fork the repository**
2. **Create a feature branch**
3. **Make your changes**
4. **Add tests**
5. **Submit a pull request**

### Development Guidelines
- **Code Style**: Follow ESLint and Prettier rules
- **Testing**: Maintain test coverage above 80%
- **Documentation**: Update README and API docs
- **Commits**: Use conventional commit messages

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

### Getting Help
- **Documentation**: Check README files
- **API Docs**: Use Swagger UI
- **Issues**: Open GitHub issues
- **Discussions**: Use GitHub discussions

### Common Issues
- **Database Connection**: Check PostgreSQL status
- **Authentication**: Verify JWT configuration
- **CORS Errors**: Check CORS origin settings
- **Build Issues**: Clear node_modules and reinstall

## 🔮 Roadmap

### Phase 2 (Next Release)
- **Real-time Updates**: WebSocket integration
- **Advanced Analytics**: Enhanced reporting
- **Mobile App**: React Native companion
- **Offline Mode**: Progressive Web App features

### Phase 3 (Future)
- **Multi-tenant**: SaaS capabilities
- **API Gateway**: Microservices architecture
- **Machine Learning**: Predictive analytics
- **IoT Integration**: Smart inventory tracking

## 📊 System Requirements

### Minimum Requirements
- **CPU**: 2 cores
- **RAM**: 4GB
- **Storage**: 20GB
- **OS**: Linux, macOS, or Windows

### Recommended Requirements
- **CPU**: 4+ cores
- **RAM**: 8GB+
- **Storage**: 50GB+ SSD
- **OS**: Ubuntu 20.04+ or CentOS 8+

### Production Requirements
- **CPU**: 8+ cores
- **RAM**: 16GB+
- **Storage**: 100GB+ SSD
- **OS**: Ubuntu 22.04 LTS
- **Load Balancer**: HAProxy or Nginx
- **Monitoring**: Prometheus + Grafana

---

**Built with ❤️ using modern web technologies**
