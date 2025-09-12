import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ChartData } from '../components/chart/chart.component';

@Component({
  selector: 'app-reports-management',
  templateUrl: './reports-management.component.html',
  styleUrls: ['./reports-management.component.scss']
})
export class ReportsManagementComponent implements OnInit {
  dateFrom = '';
  dateTo = '';
  selectedCategory = '';
  selectedSupplier = '';
  currentUser: any = null;
  loading = false;
  isExporting = false;
  exportingFormat: 'pdf' | 'excel' | 'csv' | null = null;
  isSearching = false;
  
  // View toggle
  currentView: 'chart' | 'table' = 'chart';
  
  // Loading states for detail views
  loadingDetails = {
    sales: false,
    purchases: false,
    inventory: false,
    topProducts: false
  };
  
  // Table data
  tableData: any[] = [];
  filteredTableData: any[] = [];
  tableColumns: any[] = [];
  tableActions: any[] = [];
  
  // Table pagination
  tablePagination = {
    page: 1,
    pageSize: 10,
    total: 0,
    totalPages: 0
  };
  
  // Table sorting and filtering
  sortColumn = '';
  sortDirection: 'asc' | 'desc' = 'asc';
  tableSearchQuery = '';

  categories = ['Electronics', 'Furniture', 'Accessories'];
  suppliers = ['Tech Corp', 'FurniCo', 'Office Supply Co'];

  // Sample data
  totalSales = 125000;
  totalPurchases = 85000;
  topProduct = 'Laptop';
  topSupplier = 'Tech Corp';

  // Chart data
  salesTrendData: ChartData | null = null;
  purchasesByCategoryData: ChartData | null = null;
  inventoryDistributionData: ChartData | null = null;
  topProductsData: ChartData | null = null;

  constructor(private router: Router) {}

  ngOnInit() {
    this.checkAuth();
    this.loadData();
    this.loadChartData();
    this.setupTableColumns();
    this.setupTableActions();
  }

  private checkAuth() {
    const userStr = localStorage.getItem('user');
    const token = localStorage.getItem('token');
    
    if (!userStr || !token) {
      this.router.navigate(['/login']);
      return;
    }

    // Allow both admin and regular users to access reports
    // Admin users will see full management features
    // Regular users will see read-only or limited features
    const user = JSON.parse(userStr);
    this.currentUser = user;
  }

  private loadData() {
    this.loading = true;
    // Simulate API call
    setTimeout(() => {
      // Load report data based on filters
      this.generateReportData();
      this.loading = false;
    }, 1000);
  }

  private loadChartData() {
    // Generate chart data based on user role and filters
    this.generateSalesTrendData();
    this.generatePurchasesByCategoryData();
    this.generateInventoryDistributionData();
    this.generateTopProductsData();
  }

  private generateReportData() {
    // Generate sample data based on current filters
    console.log('Generating report data with filters:', {
      dateFrom: this.dateFrom,
      dateTo: this.dateTo,
      category: this.selectedCategory,
      supplier: this.selectedSupplier
    });
  }

  exportReport(format: 'pdf' | 'excel' | 'csv') {
    if (!this.isAdmin) {
      alert('Admin access required for report exports');
      return;
    }

    console.log(`Exporting report as ${format.toUpperCase()}`);
    
    // Set loading state
    this.isExporting = true;
    this.exportingFormat = format;
    
    // If in table view, export table data directly
    if (this.currentView === 'table') {
      this.exportTableData(format);
      return;
    }
    
    // Build query parameters for API export
    const params = new URLSearchParams();
    if (this.dateFrom) params.append('dateFrom', this.dateFrom);
    if (this.dateTo) params.append('dateTo', this.dateTo);
    if (this.selectedCategory) params.append('category', this.selectedCategory);
    if (this.selectedSupplier) params.append('supplier', this.selectedSupplier);
    
    const queryString = params.toString();
    const url = `/api/reports/export/${format}${queryString ? '?' + queryString : ''}`;
    
    // Get auth token
    const token = localStorage.getItem('token');
    if (!token) {
      alert('Authentication required');
      this.isExporting = false;
      this.exportingFormat = null;
      return;
    }
    
    // Make API call
    fetch(url, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    })
    .then(response => {
      if (!response.ok) {
        throw new Error(`Export failed: ${response.status} ${response.statusText}`);
      }
      return response.blob();
    })
    .then(blob => {
      // Create download link
      const downloadUrl = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = downloadUrl;
      
      // Set filename based on format
      const today = new Date().toISOString().split('T')[0];
      const filename = `inventory-report-${today}.${format}`;
      link.download = filename;
      
      // Trigger download
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(downloadUrl);
      
      // Show success message
      this.showExportSuccess(format);
    })
    .catch(error => {
      console.error('Export error:', error);
      alert(`Export failed: ${error.message}`);
    })
    .finally(() => {
      this.isExporting = false;
      this.exportingFormat = null;
    });
  }

  private exportTableData(format: 'pdf' | 'excel' | 'csv') {
    const today = new Date().toISOString().split('T')[0];
    const filename = `inventory-table-${today}`;
    
    try {
      switch (format) {
        case 'csv':
          const csvContent = this.generateTableCSV();
          this.downloadCSV(csvContent, `${filename}.csv`);
          break;
        case 'excel':
          this.generateTableExcel(filename);
          break;
        case 'pdf':
          this.generateTablePDF(filename);
          break;
      }
      this.showExportSuccess(format);
    } catch (error) {
      console.error('Table export error:', error);
      alert(`Export failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      this.isExporting = false;
      this.exportingFormat = null;
    }
  }

  private generateTableCSV(): string {
    const headers = this.tableColumns.map(col => col.label);
    const rows = this.filteredTableData.map(row => 
      this.tableColumns.map(col => {
        const value = row[col.key];
        if (typeof value === 'number') {
          return col.key === 'price' || col.key === 'total' ? `$${value.toFixed(2)}` : value.toString();
        }
        return value || '';
      })
    );
    
    return [headers.join(','), ...rows.map(row => row.join(','))].join('\n');
  }

  private generateTableExcel(filename: string) {
    // For Excel export, we'll use a simple CSV approach
    // In a real implementation, you'd use a library like xlsx
    const csvContent = this.generateTableCSV();
    this.downloadCSV(csvContent, `${filename}.xlsx`);
  }

  private generateTablePDF(filename: string) {
    // For PDF export, we'll use a simple CSV approach
    // In a real implementation, you'd use a library like jsPDF
    const csvContent = this.generateTableCSV();
    this.downloadCSV(csvContent, `${filename}.pdf`);
  }

  private showExportSuccess(format: string) {
    // You can implement a toast notification here
    console.log(`${format.toUpperCase()} report exported successfully!`);
    // For now, we'll use a simple alert
    alert(`${format.toUpperCase()} report exported successfully!`);
  }

  get isAdmin(): boolean {
    return this.currentUser?.role === 'admin';
  }

  private generateSalesTrendData() {
    // Generate sales trend data based on user role
    const days = 30;
    const labels = [];
    const salesData = [];
    
    for (let i = days - 1; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      labels.push(date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }));
      
      // Generate different data based on user role
      if (this.isAdmin) {
        // Admin sees full company data
        salesData.push(Math.floor(Math.random() * 10000) + 5000);
      } else {
        // Regular user sees their own data (smaller scale)
        salesData.push(Math.floor(Math.random() * 2000) + 1000);
      }
    }

    this.salesTrendData = {
      labels: labels,
      datasets: [{
        label: 'Sales',
        data: salesData,
        borderColor: '#3B82F6',
        backgroundColor: 'rgba(59, 130, 246, 0.1)',
        fill: true
      }]
    };
  }

  private generatePurchasesByCategoryData() {
    // Generate purchases by category data
    const categories = this.categories;
    const purchaseData = categories.map(() => Math.floor(Math.random() * 5000) + 1000);

    this.purchasesByCategoryData = {
      labels: categories,
      datasets: [{
        label: 'Purchases',
        data: purchaseData,
        backgroundColor: '#3B82F6'
      }]
    };
  }

  private generateInventoryDistributionData() {
    // Generate inventory distribution data with more realistic values
    const categories = ['Electronics', 'Furniture', 'Accessories', 'Office Supplies', 'Tools'];
    const distributionData = [35, 25, 20, 15, 5]; // More realistic distribution

    this.inventoryDistributionData = {
      labels: categories,
      datasets: [{
        label: 'Inventory %',
        data: distributionData,
        backgroundColor: [
          '#3B82F6', // Electronics - Blue
          '#10B981', // Furniture - Green  
          '#F59E0B', // Accessories - Yellow
          '#EF4444', // Office Supplies - Red
          '#8B5CF6'  // Tools - Purple
        ]
      }]
    };
  }

  private generateTopProductsData() {
    // Generate top products data
    const products = ['Laptop', 'Mouse', 'Keyboard', 'Monitor', 'Headphones'];
    const salesData = products.map(() => Math.floor(Math.random() * 100) + 10);

    this.topProductsData = {
      labels: products,
      datasets: [{
        label: 'Sales',
        data: salesData,
        backgroundColor: '#3B82F6'
      }]
    };
  }

  viewTopProductsDetails() {
    if (!this.isAdmin) { alert('Admin access required to view detailed reports'); return; }
    this.loadingDetails.topProducts = true;
    setTimeout(() => {
      const params = new URLSearchParams();
      if (this.dateFrom && this.dateTo) {
        params.append('dateRange', `${this.dateFrom} to ${this.dateTo}`);
      }
      const queryString = params.toString();
      const url = `/reports/top-products-details${queryString ? '?' + queryString : ''}`;
      this.router.navigateByUrl(url);
      this.loadingDetails.topProducts = false;
    }, 500);
  }

  onFilterChange() {
    // Reload data when filters change
    this.loadData();
    this.loadChartData();
    this.loadTableData();
  }

  onSearch() {
    this.isSearching = true;
    
    // Simulate search delay for better UX
    setTimeout(() => {
      this.loadData();
      this.loadChartData();
      this.loadTableData();
      this.isSearching = false;
    }, 800);
  }

  onClearFilters() {
    this.dateFrom = '';
    this.dateTo = '';
    this.selectedCategory = '';
    this.selectedSupplier = '';
    
    // Reload data with cleared filters
    this.loadData();
    this.loadChartData();
    this.loadTableData();
  }

  // View toggle methods
  switchView(view: 'chart' | 'table') {
    this.currentView = view;
    if (view === 'table') {
      this.loadTableData();
    }
  }

  // Table setup methods
  private setupTableColumns() {
    this.tableColumns = [
      { key: 'date', label: 'Date', sortable: true },
      { key: 'type', label: 'Type', sortable: true },
      { key: 'category', label: 'Category', sortable: true },
      { key: 'product', label: 'Product', sortable: true },
      { key: 'quantity', label: 'Quantity', sortable: true },
      { key: 'price', label: 'Price', sortable: true },
      { key: 'total', label: 'Total', sortable: true },
      { key: 'user', label: 'User', sortable: true },
      { key: 'status', label: 'Status', sortable: true }
    ];
  }

  private setupTableActions() {
    this.tableActions = [
      { label: 'View Details', icon: 'view', color: 'primary', onClick: (row: any) => this.viewDetails(row) },
      { label: 'Export Row', icon: 'download', color: 'secondary', onClick: (row: any) => this.exportRow(row) }
    ];
  }

  private loadTableData() {
    // Generate sample table data based on current filters
    this.tableData = this.generateTableData();
    this.filteredTableData = [...this.tableData];
    this.updateTablePagination();
  }

  private generateTableData() {
    const data = [];
    const types = ['Sale', 'Purchase'];
    const statuses = ['Completed', 'Pending', 'Cancelled'];
    const products = ['Laptop', 'Mouse', 'Keyboard', 'Monitor', 'Headphones', 'Tablet', 'Phone'];
    const categories = ['Electronics', 'Furniture', 'Accessories'];
    const users = ['John Doe', 'Jane Smith', 'Admin User', 'Manager User'];

    // Generate 50 sample records
    for (let i = 0; i < 50; i++) {
      const type = types[Math.floor(Math.random() * types.length)];
      const product = products[Math.floor(Math.random() * products.length)];
      const category = categories[Math.floor(Math.random() * categories.length)];
      const quantity = Math.floor(Math.random() * 20) + 1;
      const price = Math.floor(Math.random() * 1000) + 10;
      const total = quantity * price;
      const user = users[Math.floor(Math.random() * users.length)];
      const status = statuses[Math.floor(Math.random() * statuses.length)];
      
      // Generate date within the last 30 days
      const date = new Date();
      date.setDate(date.getDate() - Math.floor(Math.random() * 30));

      data.push({
        id: `TXN-${String(i + 1).padStart(4, '0')}`,
        date: date.toISOString().split('T')[0],
        type,
        category,
        product,
        quantity,
        price,
        total,
        user,
        status
      });
    }

    // Apply filters
    let filteredData = data;

    if (this.dateFrom) {
      filteredData = filteredData.filter(item => item.date >= this.dateFrom);
    }
    if (this.dateTo) {
      filteredData = filteredData.filter(item => item.date <= this.dateTo);
    }
    if (this.selectedCategory) {
      filteredData = filteredData.filter(item => item.category === this.selectedCategory);
    }
    if (this.selectedSupplier) {
      // For demo purposes, we'll filter by user as supplier
      filteredData = filteredData.filter(item => item.user.includes(this.selectedSupplier));
    }

    return filteredData;
  }

  // Table interaction methods
  onTableSearch() {
    if (!this.tableSearchQuery) {
      this.filteredTableData = [...this.tableData];
    } else {
      const query = this.tableSearchQuery.toLowerCase();
      this.filteredTableData = this.tableData.filter(item =>
        item.product.toLowerCase().includes(query) ||
        item.category.toLowerCase().includes(query) ||
        item.user.toLowerCase().includes(query) ||
        item.type.toLowerCase().includes(query) ||
        item.status.toLowerCase().includes(query)
      );
    }
    this.updateTablePagination();
  }

  onTableSort(column: string) {
    if (this.sortColumn === column) {
      this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortColumn = column;
      this.sortDirection = 'asc';
    }

    this.filteredTableData.sort((a, b) => {
      let aVal = a[column];
      let bVal = b[column];

      if (typeof aVal === 'string') {
        aVal = aVal.toLowerCase();
        bVal = bVal.toLowerCase();
      }

      if (aVal < bVal) return this.sortDirection === 'asc' ? -1 : 1;
      if (aVal > bVal) return this.sortDirection === 'asc' ? 1 : -1;
      return 0;
    });

    this.updateTablePagination();
  }

  onTablePageChange(page: number) {
    this.tablePagination.page = page;
  }

  private updateTablePagination() {
    this.tablePagination.total = this.filteredTableData.length;
    this.tablePagination.totalPages = Math.ceil(this.tablePagination.total / this.tablePagination.pageSize);
  }

  get paginatedTableData() {
    const start = (this.tablePagination.page - 1) * this.tablePagination.pageSize;
    const end = start + this.tablePagination.pageSize;
    return this.filteredTableData.slice(start, end);
  }

  // Table action methods
  viewDetails(row: any) {
    console.log('View details for:', row);
    // You can implement a modal or navigation here
  }

  exportRow(row: any) {
    const csvContent = this.generateRowCSV(row);
    this.downloadCSV(csvContent, `transaction-${row.id}.csv`);
  }

  private generateRowCSV(row: any): string {
    const headers = ['ID', 'Date', 'Type', 'Category', 'Product', 'Quantity', 'Price', 'Total', 'User', 'Status'];
    const values = [
      row.id,
      row.date,
      row.type,
      row.category,
      row.product,
      row.quantity.toString(),
      `$${row.price.toFixed(2)}`,
      `$${row.total.toFixed(2)}`,
      row.user,
      row.status
    ];
    
    return [headers.join(','), values.join(',')].join('\n');
  }

  private downloadCSV(content: string, filename: string) {
    const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', filename);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  // Utility methods for template
  trackByRowId(index: number, row: any): string {
    return row.id;
  }

  getPageNumbers(): number[] {
    const pages = [];
    const start = Math.max(1, this.tablePagination.page - 2);
    const end = Math.min(this.tablePagination.totalPages, this.tablePagination.page + 2);
    
    for (let i = start; i <= end; i++) {
      pages.push(i);
    }
    return pages;
  }

  getTypeBadgeClass(type: string): string {
    return type === 'Sale' ? 'badge-success' : 'badge-warning';
  }

  getStatusBadgeClass(status: string): string {
    switch (status) {
      case 'Completed':
        return 'badge-success';
      case 'Pending':
        return 'badge-warning';
      case 'Cancelled':
        return 'badge-danger';
      default:
        return 'badge-secondary';
    }
  }

  // Math utility for template
  Math = Math;

  // View Details button handlers
  viewSalesDetails() {
    if (!this.isAdmin) {
      alert('Admin access required to view detailed reports');
      return;
    }
    
    this.loadingDetails.sales = true;
    
    // Simulate loading delay for better UX
    setTimeout(() => {
      const params = new URLSearchParams();
      if (this.dateFrom) params.append('dateRange', this.getDateRangeParam());
      
      const queryString = params.toString();
      const url = `/reports/sales-details${queryString ? '?' + queryString : ''}`;
      this.router.navigateByUrl(url);
      this.loadingDetails.sales = false;
    }, 500);
  }

  viewPurchasesCategoryDetails() {
    if (!this.isAdmin) {
      alert('Admin access required to view detailed reports');
      return;
    }
    
    this.loadingDetails.purchases = true;
    
    // Simulate loading delay for better UX
    setTimeout(() => {
      const params = new URLSearchParams();
      if (this.dateFrom) params.append('dateRange', this.getDateRangeParam());
      
      const queryString = params.toString();
      const url = `/reports/purchases-category-details${queryString ? '?' + queryString : ''}`;
      this.router.navigateByUrl(url);
      this.loadingDetails.purchases = false;
    }, 500);
  }

  viewInventoryDistributionDetails() {
    if (!this.isAdmin) {
      alert('Admin access required to view detailed reports');
      return;
    }
    
    this.loadingDetails.inventory = true;
    
    // Simulate loading delay for better UX
    setTimeout(() => {
      const params = new URLSearchParams();
      if (this.dateFrom) params.append('dateRange', this.getDateRangeParam());
      
      const queryString = params.toString();
      const url = `/reports/inventory-distribution-details${queryString ? '?' + queryString : ''}`;
      this.router.navigateByUrl(url);
      this.loadingDetails.inventory = false;
    }, 500);
  }

  private getDateRangeParam(): string {
    if (this.dateFrom && this.dateTo) {
      return `${this.dateFrom}_to_${this.dateTo}`;
    } else if (this.dateFrom) {
      return `from_${this.dateFrom}`;
    } else if (this.dateTo) {
      return `to_${this.dateTo}`;
    }
    return '30d'; // default
  }
}