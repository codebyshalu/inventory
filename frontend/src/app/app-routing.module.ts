import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

// Guards
import { AuthGuard } from './guards/auth.guard';
import { GuestGuard } from './guards/guest.guard';

// Layouts
import { AuthLayoutComponent } from './layouts/auth-layout/auth-layout.component';
import { DashboardLayoutComponent } from './layouts/dashboard-layout/dashboard-layout.component';

// Components
import { LoginComponent } from './login/login.component';
import { DashboardComponent } from './dashboard/dashboard.component';
import { AdminDashboardComponent } from './admin-dashboard/admin-dashboard.component';
import { UserManagementComponent } from './user-management/user-management.component';
import { ItemsManagementComponent } from './items-management/items-management.component';
import { CategoriesManagementComponent } from './categories-management/categories-management.component';
import { TransactionsManagementComponent } from './transactions-management/transactions-management.component';
import { ReportsManagementComponent } from './reports-management/reports-management.component';
import { SettingsManagementComponent } from './settings-management/settings-management.component';
import { ProfileComponent } from './profile/profile.component';

// Report Details Components
import { SalesDetailsComponent } from './reports-details/sales-details/sales-details.component';
import { PurchasesCategoryDetailsComponent } from './reports-details/purchases-category-details/purchases-category-details.component';
import { InventoryDistributionDetailsComponent } from './reports-details/inventory-distribution-details/inventory-distribution-details.component';
import { TopProductsDetailsComponent } from './reports-details/top-products-details/top-products-details.component';

const routes: Routes = [
  // Auth routes (no sidebar/topbar)
  {
    path: '',
    component: AuthLayoutComponent,
    children: [
      { 
        path: '', 
        redirectTo: '/login', 
        pathMatch: 'full' 
      },
      { 
        path: 'login', 
        component: LoginComponent,
        canActivate: [GuestGuard]
      }
    ]
  },

  // Dashboard routes (with sidebar/topbar)
  {
    path: '',
    component: DashboardLayoutComponent,
    canActivate: [AuthGuard],
    children: [
      { 
        path: 'dashboard', 
        component: DashboardComponent 
      },
      { 
        path: 'admin-dashboard', 
        component: AdminDashboardComponent 
      },
      { 
        path: 'user-management', 
        component: UserManagementComponent 
      },
      { 
        path: 'items-management', 
        component: ItemsManagementComponent 
      },
      { 
        path: 'categories-management', 
        component: CategoriesManagementComponent 
      },
      { 
        path: 'transactions-management', 
        component: TransactionsManagementComponent 
      },
      { 
        path: 'reports-management', 
        component: ReportsManagementComponent 
      },
      { 
        path: 'settings-management', 
        component: SettingsManagementComponent 
      },
      { 
        path: 'profile', 
        component: ProfileComponent 
      },
      
      // Report Details Routes
      { 
        path: 'reports/sales-details', 
        component: SalesDetailsComponent 
      },
      { 
        path: 'reports/purchases-category-details', 
        component: PurchasesCategoryDetailsComponent 
      },
      { 
        path: 'reports/inventory-distribution-details', 
        component: InventoryDistributionDetailsComponent 
      },
      { 
        path: 'reports/top-products-details', 
        component: TopProductsDetailsComponent 
      }
    ]
  },

  // Logout route
  { 
    path: 'logout', 
    redirectTo: '/login' 
  },

  // Wildcard route - redirect to login
  { 
    path: '**', 
    redirectTo: '/login' 
  }
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }