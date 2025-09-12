import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ChartData } from '../../components/chart/chart.component';

@Component({
  selector: 'app-inventory-distribution-details',
  templateUrl: './inventory-distribution-details.component.html',
  styleUrls: ['./inventory-distribution-details.component.scss']
})
export class InventoryDistributionDetailsComponent implements OnInit {
  loading = false;
  error: string | null = null;
  dateRange: string = '';
  
  // Chart data
  inventoryDistributionData: ChartData | null = null;
  stockLevelsData: ChartData | null = null;
  categoryValueData: ChartData | null = null;
  
  // Summary data
  totalItems = 0;
  totalValue = 0;
  averageStockLevel = 0;
  lowStockItems = 0;
  
  // Table data
  categoryDistribution: any[] = [];
  stockLevels: any[] = [];
  topValueItems: any[] = [];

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
      this.generateInventoryDetails();
    });
  }

  private generateInventoryDetails() {
    try {
      // Generate detailed inventory data
      this.generateInventoryDistributionData();
      this.generateStockLevelsData();
      this.generateCategoryValueData();
      this.generateSummaryData();
      this.generateTableData();
      
      this.loading = false;
    } catch (error) {
      this.error = 'Failed to load inventory details';
      this.loading = false;
    }
  }

  private generateInventoryDistributionData() {
    const categories = ['Electronics', 'Furniture', 'Accessories', 'Office Supplies', 'Books'];
    const distributionData = categories.map(() => Math.floor(Math.random() * 30) + 10);
    
    this.inventoryDistributionData = {
      labels: categories,
      datasets: [{
        label: 'Items Count',
        data: distributionData,
        backgroundColor: '#8B5CF6'
      }]
    };
  }

  private generateStockLevelsData() {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
    const stockData = months.map(() => Math.floor(Math.random() * 100) + 50);
    
    this.stockLevelsData = {
      labels: months,
      datasets: [{
        label: 'Stock Level',
        data: stockData,
        backgroundColor: '#F59E0B',
        borderColor: '#F59E0B',
        fill: true
      }]
    };
  }

  private generateCategoryValueData() {
    const categories = ['Electronics', 'Furniture', 'Accessories', 'Office Supplies', 'Books'];
    const valueData = categories.map(() => Math.floor(Math.random() * 100000) + 10000);
    
    this.categoryValueData = {
      labels: categories,
      datasets: [{
        label: 'Total Value',
        data: valueData,
        backgroundColor: '#10B981'
      }]
    };
  }

  private generateSummaryData() {
    const categories = ['Electronics', 'Furniture', 'Accessories', 'Office Supplies', 'Books'];
    const distributionData = categories.map(() => Math.floor(Math.random() * 30) + 10);
    const valueData = categories.map(() => Math.floor(Math.random() * 100000) + 10000);
    
    this.totalItems = distributionData.reduce((sum, val) => sum + val, 0);
    this.totalValue = valueData.reduce((sum, val) => sum + val, 0);
    this.averageStockLevel = Math.round(this.totalItems / categories.length);
    this.lowStockItems = Math.floor(Math.random() * 10) + 2; // Items with low stock
  }

  private generateTableData() {
    const categories = ['Electronics', 'Furniture', 'Accessories', 'Office Supplies', 'Books'];
    const products = ['Laptop', 'Office Chair', 'Wireless Mouse', 'Notebook', 'Programming Book'];
    
    // Generate category distribution data
    this.categoryDistribution = categories.map(category => ({
      category,
      itemCount: Math.floor(Math.random() * 30) + 10,
      totalValue: Math.floor(Math.random() * 100000) + 10000,
      avgValue: Math.floor(Math.random() * 2000) + 500,
      growth: (Math.random() - 0.5) * 20
    }));
    
    // Generate stock levels data
    this.stockLevels = products.map(product => ({
      product,
      currentStock: Math.floor(Math.random() * 100) + 10,
      minStock: Math.floor(Math.random() * 20) + 5,
      maxStock: Math.floor(Math.random() * 200) + 50,
      status: Math.random() > 0.7 ? 'Low Stock' : 'In Stock'
    }));
    
    // Generate top value items data
    this.topValueItems = products.map(product => ({
      product,
      value: Math.floor(Math.random() * 50000) + 5000,
      stock: Math.floor(Math.random() * 50) + 5,
      category: categories[Math.floor(Math.random() * categories.length)],
      lastUpdated: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
    }));
  }

  goBack() {
    this.router.navigate(['/reports-management']);
  }

  exportData() {
    // Export functionality can be implemented here
    console.log('Exporting inventory distribution details data');
  }
}
