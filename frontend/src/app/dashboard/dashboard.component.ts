import { Component, OnInit, HostBinding } from '@angular/core';
import { Router } from '@angular/router';
import { ThemeService } from '../services/theme.service';
import { KPIData } from '../components/kpi-card/kpi-card.component';
import { ChartData } from '../components/chart/chart.component';

interface ActivityItem {
  description: string;
  timestamp: string;
}

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss']
})
export class DashboardComponent implements OnInit {
  currentUser: any = null;
  isLoading = false;
  isRefreshing = false;
  selectedPeriod = '7d';
  
  // KPI Data
  kpiData = {
    totalItems: {
      title: 'Total Items',
      value: 0,
      change: { value: 12, type: 'increase' as const },
      icon: 'package',
      color: 'primary' as const
    },
    categories: {
      title: 'Categories',
      value: 0,
      change: { value: 3, type: 'increase' as const },
      icon: 'tags',
      color: 'secondary' as const
    },
    transactions: {
      title: 'Transactions',
      value: 0,
      change: { value: 8, type: 'increase' as const },
      icon: 'arrow-left-right',
      color: 'accent' as const
    },
    lowStock: {
      title: 'Low Stock',
      value: 0,
      change: { value: 2, type: 'increase' as const },
      icon: 'alert-triangle',
      color: 'warning' as const
    }
  };
  
  
  // Recent Activity
  recentActivity: ActivityItem[] = [];
  
  // Sales Chart Data
  salesChartData: ChartData = {
    labels: [],
    datasets: []
  };

  @HostBinding('class') get themeClass() {
    return this.themeService.getCurrentTheme();
  }

  constructor(
    private router: Router,
    public themeService: ThemeService
  ) {}

  ngOnInit() {
    this.loadCurrentUser();
    this.loadDashboardData();
    this.loadRecentActivity();
    // Load chart data first to ensure it's available when chart renders
    this.loadSalesChartData();
  }

  loadCurrentUser() {
    const userStr = localStorage.getItem('user');
    if (userStr) {
      try {
        this.currentUser = JSON.parse(userStr);
      } catch (error) {
        console.error('Error parsing user data:', error);
        this.currentUser = null;
      }
    }
  }

  loadDashboardData() {
    this.isLoading = true;
    
    // Mock data - in real app, this would come from API
    setTimeout(() => {
      this.kpiData.totalItems.value = 1247;
      this.kpiData.categories.value = 23;
      this.kpiData.transactions.value = 89;
      this.kpiData.lowStock.value = 12;
      this.isLoading = false;
    }, 1000);
  }

  loadRecentActivity() {
    // Mock recent activity data
    this.recentActivity = [
      {
        description: 'New item "Laptop Pro" added to inventory',
        timestamp: '2 hours ago'
      },
      {
        description: 'Stock level updated for "Office Chair"',
        timestamp: '4 hours ago'
      },
      {
        description: 'Transaction #12345 completed',
        timestamp: '6 hours ago'
      },
      {
        description: 'Category "Electronics" updated',
        timestamp: '1 day ago'
      },
      {
        description: 'Low stock alert for "Mouse Pad"',
        timestamp: '2 days ago'
      }
    ];
  }

  loadSalesChartData() {
    // Generate sample sales data based on selected period
    const now = new Date();
    const labels: string[] = [];
    const salesData: number[] = [];
    const revenueData: number[] = [];

    let days = 7;
    if (this.selectedPeriod === '30d') days = 30;
    if (this.selectedPeriod === '90d') days = 90;

    for (let i = days - 1; i >= 0; i--) {
      const date = new Date(now);
      date.setDate(date.getDate() - i);
      
      if (days <= 7) {
        labels.push(date.toLocaleDateString('en-US', { weekday: 'short' }));
      } else if (days <= 30) {
        labels.push(date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }));
      } else {
        labels.push(date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }));
      }

      // Generate realistic sales data with some randomness
      const baseSales = 50 + Math.random() * 100;
      const baseRevenue = baseSales * (80 + Math.random() * 40);
      
      salesData.push(Math.round(baseSales));
      revenueData.push(Math.round(baseRevenue));
    }

    this.salesChartData = {
      labels: labels,
      datasets: [
        {
          label: 'Sales',
          data: salesData,
          borderColor: '#3b82f6',
          backgroundColor: 'rgba(59, 130, 246, 0.1)',
          fill: true
        },
        {
          label: 'Revenue ($)',
          data: revenueData,
          borderColor: '#10b981',
          backgroundColor: 'rgba(16, 185, 129, 0.1)',
          fill: true
        }
      ]
    };
  }


  refreshData() {
    this.isRefreshing = true;
    
    // Simulate refresh delay for better UX
    setTimeout(() => {
      this.loadDashboardData();
      this.loadSalesChartData();
      this.isRefreshing = false;
    }, 1500);
  }

  onPeriodChange() {
    this.loadSalesChartData();
  }

  addNewItem() {
    this.router.navigate(['/items-management']);
  }

  viewReports() {
    this.router.navigate(['/reports-management']);
  }

  manageCategories() {
    this.router.navigate(['/categories-management']);
  }

  viewTransactions() {
    this.router.navigate(['/transactions-management']);
  }

  viewAllActivity() {
    // TODO: Navigate to activity log page
    console.log('View all activity');
  }
}