import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ChartData } from '../../components/chart/chart.component';

@Component({
  selector: 'app-sales-details',
  templateUrl: './sales-details.component.html',
  styleUrls: ['./sales-details.component.scss']
})
export class SalesDetailsComponent implements OnInit {
  loading = false;
  error: string | null = null;
  dateRange: string = '';
  
  // Chart data
  salesTrendData: ChartData | null = null;
  dailySalesData: ChartData | null = null;
  topProductsData: ChartData | null = null;
  
  // Summary data
  totalSales = 0;
  averageDailySales = 0;
  peakSalesDay = '';
  peakSalesAmount = 0;
  
  // Table data
  dailySales: any[] = [];
  productSales: any[] = [];

  constructor(
    private route: ActivatedRoute,
    private router: Router
  ) {}

  ngOnInit() {
    this.loadData();
  }

  loadData() {
    this.loading = true;
    this.error = null;
    
    // Get date range from query params
    this.route.queryParams.subscribe(params => {
      this.dateRange = params['dateRange'] || '30d';
      this.generateSalesDetails();
    });
  }

  private generateSalesDetails() {
    try {
      // Generate detailed sales data
      this.generateSalesTrendData();
      this.generateDailySalesData();
      this.generateTopProductsData();
      this.generateSummaryData();
      this.generateTableData();
      
      this.loading = false;
    } catch (error) {
      this.error = 'Failed to load sales details';
      this.loading = false;
    }
  }

  private generateSalesTrendData() {
    const days = this.getDaysForPeriod(this.dateRange);
    const salesData = days.map(() => Math.floor(Math.random() * 5000) + 1000);
    
    this.salesTrendData = {
      labels: days,
      datasets: [{
        label: 'Daily Sales',
        data: salesData,
        backgroundColor: '#3B82F6',
        borderColor: '#3B82F6',
        fill: true
      }]
    };
  }

  private generateDailySalesData() {
    const days = this.getDaysForPeriod(this.dateRange);
    const salesData = days.map(() => Math.floor(Math.random() * 5000) + 1000);
    
    this.dailySalesData = {
      labels: days,
      datasets: [{
        label: 'Sales Amount',
        data: salesData,
        backgroundColor: '#10B981'
      }]
    };
  }

  private generateTopProductsData() {
    const products = ['Laptop', 'Mouse', 'Keyboard', 'Monitor', 'Headphones'];
    const salesData = products.map(() => Math.floor(Math.random() * 100) + 10);
    
    this.topProductsData = {
      labels: products,
      datasets: [{
        label: 'Units Sold',
        data: salesData,
        backgroundColor: '#F59E0B'
      }]
    };
  }

  private generateSummaryData() {
    const days = this.getDaysForPeriod(this.dateRange);
    const salesData = days.map(() => Math.floor(Math.random() * 5000) + 1000);
    
    this.totalSales = salesData.reduce((sum, val) => sum + val, 0);
    this.averageDailySales = Math.round(this.totalSales / days.length);
    
    const maxIndex = salesData.indexOf(Math.max(...salesData));
    this.peakSalesDay = days[maxIndex];
    this.peakSalesAmount = salesData[maxIndex];
  }

  private generateTableData() {
    const days = this.getDaysForPeriod(this.dateRange);
    const products = ['Laptop', 'Mouse', 'Keyboard', 'Monitor', 'Headphones'];
    
    // Generate daily sales data
    this.dailySales = days.map(day => ({
      date: day,
      sales: Math.floor(Math.random() * 5000) + 1000,
      orders: Math.floor(Math.random() * 50) + 5,
      avgOrderValue: Math.floor(Math.random() * 200) + 50
    }));
    
    // Generate product sales data
    this.productSales = products.map(product => ({
      product,
      unitsSold: Math.floor(Math.random() * 100) + 10,
      revenue: Math.floor(Math.random() * 10000) + 1000,
      growth: (Math.random() - 0.5) * 20
    }));
  }

  private getDaysForPeriod(period: string): string[] {
    const days = [];
    const today = new Date();
    let count = 30; // default
    
    switch (period) {
      case '7d': count = 7; break;
      case '30d': count = 30; break;
      case '90d': count = 90; break;
    }
    
    for (let i = count - 1; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      days.push(date.toISOString().split('T')[0]);
    }
    
    return days;
  }

  goBack() {
    this.router.navigate(['/reports-management']);
  }

  exportData() {
    // Export functionality can be implemented here
    console.log('Exporting sales details data');
  }
}
