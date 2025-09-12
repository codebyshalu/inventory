import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ChartData } from '../../components/chart/chart.component';

@Component({
  selector: 'app-purchases-category-details',
  templateUrl: './purchases-category-details.component.html',
  styleUrls: ['./purchases-category-details.component.scss']
})
export class PurchasesCategoryDetailsComponent implements OnInit {
  loading = false;
  error: string | null = null;
  dateRange: string = '';
  
  // Chart data
  purchasesByCategoryData: ChartData | null = null;
  categoryTrendData: ChartData | null = null;
  supplierData: ChartData | null = null;
  
  // Summary data
  totalPurchases = 0;
  topCategory = '';
  topCategoryAmount = 0;
  averageOrderValue = 0;
  
  // Table data
  categoryPurchases: any[] = [];
  supplierPurchases: any[] = [];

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
      this.generatePurchasesDetails();
    });
  }

  private generatePurchasesDetails() {
    try {
      // Generate detailed purchases data
      this.generatePurchasesByCategoryData();
      this.generateCategoryTrendData();
      this.generateSupplierData();
      this.generateSummaryData();
      this.generateTableData();
      
      this.loading = false;
    } catch (error) {
      this.error = 'Failed to load purchases details';
      this.loading = false;
    }
  }

  private generatePurchasesByCategoryData() {
    const categories = ['Electronics', 'Furniture', 'Accessories', 'Office Supplies', 'Books'];
    const purchaseData = categories.map(() => Math.floor(Math.random() * 20000) + 5000);
    
    this.purchasesByCategoryData = {
      labels: categories,
      datasets: [{
        label: 'Purchase Amount',
        data: purchaseData,
        backgroundColor: '#10B981'
      }]
    };
  }

  private generateCategoryTrendData() {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
    const electronicsData = months.map(() => Math.floor(Math.random() * 10000) + 5000);
    const furnitureData = months.map(() => Math.floor(Math.random() * 8000) + 3000);
    
    this.categoryTrendData = {
      labels: months,
      datasets: [
        {
          label: 'Electronics',
          data: electronicsData,
          backgroundColor: '#3B82F6',
          borderColor: '#3B82F6'
        },
        {
          label: 'Furniture',
          data: furnitureData,
          backgroundColor: '#F59E0B',
          borderColor: '#F59E0B'
        }
      ]
    };
  }

  private generateSupplierData() {
    const suppliers = ['Tech Corp', 'FurniCo', 'Office Supply Co', 'BookStore Inc', 'Accessory Plus'];
    const supplierData = suppliers.map(() => Math.floor(Math.random() * 15000) + 2000);
    
    this.supplierData = {
      labels: suppliers,
      datasets: [{
        label: 'Purchase Amount',
        data: supplierData,
        backgroundColor: '#8B5CF6'
      }]
    };
  }

  private generateSummaryData() {
    const categories = ['Electronics', 'Furniture', 'Accessories', 'Office Supplies', 'Books'];
    const purchaseData = categories.map(() => Math.floor(Math.random() * 20000) + 5000);
    
    this.totalPurchases = purchaseData.reduce((sum, val) => sum + val, 0);
    
    const maxIndex = purchaseData.indexOf(Math.max(...purchaseData));
    this.topCategory = categories[maxIndex];
    this.topCategoryAmount = purchaseData[maxIndex];
    
    this.averageOrderValue = Math.round(this.totalPurchases / 50); // Assuming 50 orders
  }

  private generateTableData() {
    const categories = ['Electronics', 'Furniture', 'Accessories', 'Office Supplies', 'Books'];
    const suppliers = ['Tech Corp', 'FurniCo', 'Office Supply Co', 'BookStore Inc', 'Accessory Plus'];
    
    // Generate category purchases data
    this.categoryPurchases = categories.map(category => ({
      category,
      amount: Math.floor(Math.random() * 20000) + 5000,
      orders: Math.floor(Math.random() * 20) + 5,
      avgOrderValue: Math.floor(Math.random() * 1000) + 200,
      growth: (Math.random() - 0.5) * 30
    }));
    
    // Generate supplier purchases data
    this.supplierPurchases = suppliers.map(supplier => ({
      supplier,
      amount: Math.floor(Math.random() * 15000) + 2000,
      orders: Math.floor(Math.random() * 15) + 3,
      avgOrderValue: Math.floor(Math.random() * 800) + 150,
      rating: (Math.random() * 2 + 3).toFixed(1)
    }));
  }

  goBack() {
    this.router.navigate(['/reports-management']);
  }

  exportData() {
    // Export functionality can be implemented here
    console.log('Exporting purchases category details data');
  }
}
