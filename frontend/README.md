# Inventory Management System - Frontend

A modern, responsive Angular frontend application for the Inventory Management System.

## 🚀 Features

- **Modern UI/UX**: Built with Angular Material Design components
- **Responsive Design**: Mobile-first approach with responsive layouts
- **Role-Based Access Control**: Different views and permissions based on user roles
- **Real-time Updates**: Live data updates and notifications
- **Advanced Filtering**: Search and filter capabilities across all entities
- **Data Visualization**: Charts and statistics dashboard
- **Mobile Optimized**: Touch-friendly interface for mobile devices

## 🛠️ Technology Stack

- **Framework**: Angular 16
- **UI Components**: Angular Material
- **Styling**: SCSS with CSS Grid and Flexbox
- **State Management**: RxJS Observables
- **HTTP Client**: Angular HttpClient with interceptors
- **Routing**: Angular Router with guards
- **Charts**: Chart.js with ng2-charts
- **Icons**: Material Icons
- **Forms**: Reactive Forms with validation

## 📱 Screens & Components

### Core Pages
- **Login**: User authentication with JWT
- **Dashboard**: Overview with statistics and charts
- **Items**: CRUD operations for inventory items
- **Categories**: Hierarchical category management
- **Transactions**: Stock movement tracking
- **Users**: User management (Admin only)
- **Audit Logs**: Activity tracking (Admin/Manager)
- **Reports**: Data analysis and exports
- **Settings**: Application configuration

### Shared Components
- **Header**: Navigation and user menu
- **Sidebar**: Main navigation menu
- **Data Tables**: Sortable, filterable data grids
- **Forms**: Reusable form components
- **Dialogs**: Confirmation and data entry modals
- **Charts**: Data visualization components

## 🏗️ Project Structure

```
src/
├── app/
│   ├── components/          # Reusable UI components
│   ├── pages/              # Main application pages
│   ├── services/           # Business logic and API services
│   ├── models/             # TypeScript interfaces
│   ├── guards/             # Route protection
│   ├── interceptors/       # HTTP request/response handling
│   └── shared/             # Shared utilities and components
├── assets/                 # Static assets
├── environments/           # Environment configuration
└── styles/                # Global styles and themes
```

## 🚀 Getting Started

### Prerequisites

- Node.js 18+ and npm
- Angular CLI 16+
- Backend API running (see main README)

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd inventory/frontend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment**
   - Copy `src/environments/environment.ts` to `environment.local.ts`
   - Update API URL if needed

4. **Start development server**
   ```bash
   npm start
   ```

5. **Open browser**
   Navigate to `http://localhost:4200`

### Build Commands

```bash
# Development build
npm run build

# Production build
npm run build:prod

# Watch mode
npm run watch
```

## 🐳 Docker Deployment

### Build Frontend Image
```bash
docker build -t inventory-frontend .
```

### Run with Docker Compose
```bash
# From project root
docker-compose -f docker-compose.full.yml up -d
```

### Access Points
- **Frontend**: http://localhost:80
- **Backend API**: http://localhost:3000
- **Database**: localhost:5432
- **Adminer**: http://localhost:8080

## 🔧 Configuration

### Environment Variables

```typescript
// src/environments/environment.ts
export const environment = {
  production: false,
  apiUrl: 'http://localhost:3000/api',
  appName: 'Inventory Management System',
  version: '1.0.0'
};
```

### API Configuration

The frontend communicates with the backend API through:
- **Base URL**: Configurable via environment files
- **Authentication**: JWT tokens with automatic refresh
- **Error Handling**: Global error interceptor
- **Rate Limiting**: Built-in request throttling

## 🎨 UI/UX Features

### Design System
- **Color Palette**: Material Design color scheme
- **Typography**: Roboto font family
- **Spacing**: Consistent 8px grid system
- **Components**: Material Design components
- **Icons**: Material Icons throughout

### Responsive Breakpoints
- **Mobile**: < 768px
- **Tablet**: 768px - 1024px
- **Desktop**: > 1024px

### Accessibility
- **ARIA Labels**: Screen reader support
- **Keyboard Navigation**: Full keyboard accessibility
- **Color Contrast**: WCAG AA compliance
- **Focus Management**: Clear focus indicators

## 🔐 Security Features

- **JWT Authentication**: Secure token-based auth
- **Route Guards**: Protected routes based on roles
- **HTTP Interceptors**: Automatic token management
- **CORS Configuration**: Secure cross-origin requests
- **Input Validation**: Client-side form validation
- **XSS Protection**: Built-in Angular security

## 📊 Data Management

### State Management
- **Observables**: RxJS for reactive data
- **Services**: Centralized data access
- **Caching**: Intelligent data caching
- **Real-time Updates**: Live data synchronization

### API Integration
- **RESTful API**: Full CRUD operations
- **Pagination**: Server-side pagination
- **Filtering**: Advanced search capabilities
- **Sorting**: Multi-column sorting
- **Bulk Operations**: Batch processing

## 🧪 Testing

### Unit Tests
```bash
npm test
```

### E2E Tests
```bash
npm run e2e
```

### Code Quality
```bash
npm run lint
npm run format
```

## 📱 Mobile Features

- **Touch Gestures**: Swipe, pinch, tap support
- **Responsive Layouts**: Adaptive grid systems
- **Mobile Navigation**: Collapsible sidebar
- **Touch-friendly Buttons**: Appropriate sizing
- **Offline Support**: Service worker ready

## 🚀 Performance Optimization

- **Lazy Loading**: Route-based code splitting
- **Tree Shaking**: Unused code elimination
- **Bundle Optimization**: Webpack optimization
- **Image Optimization**: Responsive images
- **Caching Strategies**: Browser and service worker caching

## 🔧 Development Tools

### VS Code Extensions
- Angular Language Service
- Angular Snippets
- Material Icon Theme
- Prettier
- ESLint

### Browser Extensions
- Angular DevTools
- Redux DevTools
- React Developer Tools

## 📚 API Documentation

The frontend integrates with the following API endpoints:

- **Authentication**: `/api/auth/*`
- **Items**: `/api/items/*`
- **Categories**: `/api/categories/*`
- **Transactions**: `/api/transactions/*`
- **Users**: `/api/users/*`
- **Audit Logs**: `/api/audit/*`

See the main README for complete API documentation.

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🆘 Support

For support and questions:
- Check the API documentation
- Review the console for errors
- Open an issue on GitHub
- Contact the development team

## 🔮 Future Enhancements

- **Real-time Notifications**: WebSocket integration
- **Advanced Analytics**: Enhanced reporting
- **Mobile App**: React Native companion app
- **Offline Mode**: Progressive Web App features
- **Multi-language**: Internationalization support
- **Dark Theme**: User preference themes
