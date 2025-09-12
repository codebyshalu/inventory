import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';

// App Components
import { AppComponent } from './app.component';
import { LoginComponent } from './login/login.component';
import { DashboardComponent } from './dashboard/dashboard.component';
import { AdminDashboardComponent } from './admin-dashboard/admin-dashboard.component';

// App Routing
import { AppRoutingModule } from './app-routing.module';
import { UserManagementComponent } from './user-management/user-management.component';
import { ItemsManagementComponent } from './items-management/items-management.component';
import { CategoriesManagementComponent } from './categories-management/categories-management.component';
import { TransactionsManagementComponent } from './transactions-management/transactions-management.component';
import { ReportsManagementComponent } from './reports-management/reports-management.component';
import { SettingsManagementComponent } from './settings-management/settings-management.component';

// UI Components
import { SidebarComponent } from './components/sidebar/sidebar.component';
import { TopbarComponent } from './components/topbar/topbar.component';
import { KpiCardComponent } from './components/kpi-card/kpi-card.component';
import { DataTableComponent } from './components/data-table/data-table.component';
import { ModalComponent } from './components/modal/modal.component';

// Layouts
import { AuthLayoutComponent } from './layouts/auth-layout/auth-layout.component';
import { DashboardLayoutComponent } from './layouts/dashboard-layout/dashboard-layout.component';

// Services
import { ThemeService } from './services/theme.service';
import { AnimationService } from './services/animation.service';
import { ProfileComponent } from './profile/profile.component';
import { ChartComponent } from './components/chart/chart.component';

// Report Details Components
import { SalesDetailsComponent } from './reports-details/sales-details/sales-details.component';
import { PurchasesCategoryDetailsComponent } from './reports-details/purchases-category-details/purchases-category-details.component';
import { InventoryDistributionDetailsComponent } from './reports-details/inventory-distribution-details/inventory-distribution-details.component';
import { TopProductsDetailsComponent } from './reports-details/top-products-details/top-products-details.component';

@NgModule({
  declarations: [
    AppComponent,
    LoginComponent,
    DashboardComponent,
    AdminDashboardComponent,
    UserManagementComponent,
    ItemsManagementComponent,
    CategoriesManagementComponent,
    TransactionsManagementComponent,
    ReportsManagementComponent,
    SettingsManagementComponent,
    SidebarComponent,
    TopbarComponent,
    KpiCardComponent,
    DataTableComponent,
    ModalComponent,
    AuthLayoutComponent,
    DashboardLayoutComponent,
    ProfileComponent,
    ChartComponent,
    SalesDetailsComponent,
    PurchasesCategoryDetailsComponent,
    InventoryDistributionDetailsComponent,
    TopProductsDetailsComponent
  ],
  imports: [
    BrowserModule,
    FormsModule,
    RouterModule,
    AppRoutingModule,
    BrowserAnimationsModule
  ],
  providers: [
    ThemeService,
    AnimationService
  ],
  bootstrap: [AppComponent]
})
export class AppModule { }
