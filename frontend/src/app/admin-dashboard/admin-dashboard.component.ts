import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { KPIData } from '../components/kpi-card/kpi-card.component';

interface Activity {
  id: string;
  type: 'add' | 'update' | 'delete' | 'sale';
  description: string;
  user: string;
  time: string;
}

interface QuickAction {
  id: string;
  label: string;
  color: string;
  route?: string;
}

@Component({
  selector: 'app-admin-dashboard',
  templateUrl: './admin-dashboard.component.html',
  styleUrls: ['./admin-dashboard.component.scss']
})
export class AdminDashboardComponent implements OnInit {
  loading = false;
  currentUser: any = null;

  kpiData: KPIData[] = [
    {
      title: 'Total Items',
      value: 1247,
      change: { value: 12.5, type: 'increase' },
      color: 'primary',
      trend: {
        data: [100, 120, 110, 140, 150, 160, 180],
        period: 'Last 7 days'
      }
    },
    {
      title: 'Low Stock Items',
      value: 23,
      change: { value: -5.2, type: 'decrease' },
      color: 'warning',
      trend: {
        data: [30, 28, 25, 27, 24, 23, 23],
        period: 'Last 7 days'
      }
    },
    {
      title: 'Total Sales',
      value: 45680,
      change: { value: 8.3, type: 'increase' },
      color: 'success',
      trend: {
        data: [40000, 42000, 41000, 43000, 44000, 45000, 45680],
        period: 'Last 7 days'
      }
    },
    {
      title: 'Active Users',
      value: 89,
      change: { value: 2.1, type: 'increase' },
      color: 'secondary',
      trend: {
        data: [85, 87, 86, 88, 87, 89, 89],
        period: 'Last 7 days'
      }
    }
  ];

  recentActivity: Activity[] = [
    {
      id: '1',
      type: 'add',
      description: 'Added new product "Wireless Headphones"',
      user: 'John Doe',
      time: '2 minutes ago'
    },
    {
      id: '2',
      type: 'sale',
      description: 'Sale completed for Order #12345',
      user: 'Jane Smith',
      time: '15 minutes ago'
    },
    {
      id: '3',
      type: 'update',
      description: 'Updated stock for "Laptop Stand"',
      user: 'Mike Johnson',
      time: '1 hour ago'
    },
    {
      id: '4',
      type: 'delete',
      description: 'Removed discontinued product "Old Model Phone"',
      user: 'Sarah Wilson',
      time: '2 hours ago'
    },
    {
      id: '5',
      type: 'add',
      description: 'Added new category "Accessories"',
      user: 'Tom Brown',
      time: '3 hours ago'
    }
  ];

  quickActions: QuickAction[] = [
    {
      id: '1',
      label: 'Add Product',
      color: 'bg-primary-100 text-primary-600',
      route: '/items-management'
    },
    {
      id: '2',
      label: 'Create Category',
      color: 'bg-secondary-100 text-secondary-600',
      route: '/categories-management'
    },
    {
      id: '3',
      label: 'View Reports',
      color: 'bg-accent-100 text-accent-600',
      route: '/reports-management'
    },
    {
      id: '4',
      label: 'Manage Users',
      color: 'bg-green-100 text-green-600',
      route: '/user-management'
    }
  ];

  constructor(private router: Router) {}

  ngOnInit() {
    this.loadUserData();
    this.loadDashboardData();
  }

  private loadUserData() {
    const userStr = localStorage.getItem('user');
    const token = localStorage.getItem('token');
    
    if (!userStr || !token) {
      this.router.navigate(['/login']);
      return;
    }

    this.currentUser = JSON.parse(userStr);
    
    if (this.currentUser.role !== 'admin') {
      this.router.navigate(['/dashboard']);
      return;
    }
  }

  private async loadDashboardData() {
    this.loading = true;
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // In a real application, you would fetch data from your API
      // const response = await this.apiService.getDashboardData();
      // this.kpiData = response.kpis;
      // this.recentActivity = response.activities;
      
    } catch (error) {
      console.error('Error loading dashboard data:', error);
    } finally {
      this.loading = false;
    }
  }

  getActivityIconClass(type: string): string {
    switch (type) {
      case 'add': return 'bg-green-100 text-green-600';
      case 'update': return 'bg-blue-100 text-blue-600';
      case 'delete': return 'bg-red-100 text-red-600';
      case 'sale': return 'bg-purple-100 text-purple-600';
      default: return 'bg-gray-100 text-gray-600';
    }
  }

  trackByKpiId(index: number, kpi: KPIData): string {
    return kpi.title;
  }

  trackByActivityId(index: number, activity: Activity): string {
    return activity.id;
  }

  trackByActionId(index: number, action: QuickAction): string {
    return action.id;
  }
}
