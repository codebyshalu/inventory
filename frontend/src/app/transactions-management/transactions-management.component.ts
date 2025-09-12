import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { TableColumn, TableAction, PaginationInfo } from '../components/data-table/data-table.component';
import { ModalButton } from '../components/modal/modal.component';
import { ChartData } from '../components/chart/chart.component';

interface Transaction {
  id: string;
  date: string;
  type: 'Sale' | 'Purchase';
  product: string;
  quantity: number;
  amount: number;
  user: string;
  status: 'Completed' | 'Pending' | 'Cancelled';
}

@Component({
  selector: 'app-transactions-management',
  templateUrl: './transactions-management.component.html',
  styleUrls: ['./transactions-management.component.scss']
})
export class TransactionsManagementComponent implements OnInit {
  loading = false;
  showDetailsModal = false;
  selectedTransaction: Transaction | null = null;
  searchQuery = '';
  selectedFilter = 'all';
  dateFrom = '';
  dateTo = '';
  selectedPeriod = '30d';
  currentUser: any = null;

  // Sample data
  transactions: Transaction[] = [
    { id: 'TX1001', date: '2025-09-01', type: 'Sale', product: 'Laptop', quantity: 2, amount: 1500, user: 'Admin1', status: 'Completed' },
    { id: 'TX1002', date: '2025-09-02', type: 'Sale', product: 'Mouse', quantity: 3, amount: 45, user: 'Admin1', status: 'Completed' },
    { id: 'TX1003', date: '2025-09-03', type: 'Purchase', product: 'Desk Chair', quantity: 1, amount: 120, user: 'User1', status: 'Pending' },
    { id: 'TX1004', date: '2025-09-04', type: 'Sale', product: 'Keyboard', quantity: 2, amount: 90, user: 'Admin1', status: 'Completed' },
    { id: 'TX1005', date: '2025-09-05', type: 'Sale', product: 'Monitor', quantity: 1, amount: 300, user: 'Admin1', status: 'Completed' },
    { id: 'TX1006', date: '2025-09-06', type: 'Purchase', product: 'Printer', quantity: 1, amount: 250, user: 'User2', status: 'Completed' },
    { id: 'TX1007', date: '2025-09-07', type: 'Sale', product: 'Headphones', quantity: 4, amount: 200, user: 'Admin1', status: 'Completed' },
    { id: 'TX1008', date: '2025-09-08', type: 'Purchase', product: 'Desk Lamp', quantity: 2, amount: 80, user: 'User1', status: 'Completed' },
    { id: 'TX1009', date: '2025-09-09', type: 'Sale', product: 'Webcam', quantity: 1, amount: 150, user: 'Admin1', status: 'Cancelled' },
    { id: 'TX1010', date: '2025-09-10', type: 'Sale', product: 'Tablet', quantity: 1, amount: 400, user: 'Admin1', status: 'Completed' }
  ];

  filteredTransactions: Transaction[] = [];
  
  // Chart data
  salesTrendData: ChartData | null = null;
  purchasesBySupplierData: ChartData | null = null;

  tableColumns: TableColumn[] = [
    { key: 'id', label: 'Transaction ID', sortable: true, type: 'text' },
    { key: 'date', label: 'Date', sortable: true, type: 'date', align: 'center' },
    { key: 'type', label: 'Type', sortable: true, type: 'badge', align: 'center' },
    { key: 'product', label: 'Product', sortable: true, type: 'text' },
    { key: 'quantity', label: 'Quantity', sortable: true, type: 'number', align: 'center' },
    { key: 'amount', label: 'Amount', sortable: true, type: 'number', align: 'right' },
    { key: 'user', label: 'User', sortable: true, type: 'text' },
    { key: 'status', label: 'Status', sortable: true, type: 'badge', align: 'center' }
  ];

  tableActions: TableAction[] = [];

  pagination: PaginationInfo = {
    page: 1,
    pageSize: 10,
    total: 0,
    totalPages: 0
  };

  detailsModalButtons: ModalButton[] = [
    { label: 'Close', type: 'secondary', onClick: () => this.closeDetailsModal() }
  ];

  constructor(private router: Router) {}

  ngOnInit() {
    this.checkAuth();
    this.setTableActions();
    this.loadData();
    this.loadChartData();
  }

  private checkAuth() {
    const userStr = localStorage.getItem('user');
    const token = localStorage.getItem('token');
    
    if (!userStr || !token) {
      this.router.navigate(['/login']);
      return;
    }

    // Allow both admin and regular users to access transactions
    // Admin users will see full management features
    // Regular users will see read-only or limited features
    const user = JSON.parse(userStr);
    this.currentUser = user;
  }

  private loadData() {
    this.loading = true;
    // Simulate API call
    setTimeout(() => {
      this.applyFilters();
      this.loading = false;
    }, 1000);
  }

  private loadChartData() {
    this.loadSalesTrendData();
    this.loadPurchasesBySupplierData();
  }

  private loadSalesTrendData() {
    const days = this.getDaysForPeriod(this.selectedPeriod);
    const salesData = this.generateSalesTrendData(days);
    
    this.salesTrendData = {
      labels: salesData.labels,
      datasets: [{
        label: 'Sales Amount ($)',
        data: salesData.values,
        borderColor: '#3b82f6',
        backgroundColor: 'rgba(59, 130, 246, 0.1)',
        fill: true
      }]
    };
  }

  private loadPurchasesBySupplierData() {
    const supplierData = this.generatePurchasesBySupplierData();
    
    this.purchasesBySupplierData = {
      labels: supplierData.labels,
      datasets: [{
        label: 'Purchase Amount ($)',
        data: supplierData.values,
        backgroundColor: '#3b82f6',
        fill: false
      }]
    };
  }

  private getDaysForPeriod(period: string): number {
    switch (period) {
      case '7d': return 7;
      case '30d': return 30;
      case '90d': return 90;
      default: return 30;
    }
  }

  private generateSalesTrendData(days: number): { labels: string[], values: number[] } {
    const labels: string[] = [];
    const values: number[] = [];
    const today = new Date();
    
    for (let i = days - 1; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      labels.push(date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }));
      
      // Generate realistic sales data based on actual transactions
      const daySales = this.getSalesForDate(date);
      values.push(daySales);
    }
    
    return { labels, values };
  }

  private getSalesForDate(date: Date): number {
    const dateStr = date.toISOString().split('T')[0];
    return this.transactions
      .filter(t => t.date === dateStr && t.type === 'Sale' && t.status === 'Completed')
      .reduce((sum, t) => sum + t.amount, 0);
  }

  private generatePurchasesBySupplierData(): { labels: string[], values: number[] } {
    // Mock supplier data - in a real app, this would come from the API
    const suppliers = ['TechCorp', 'OfficeSupply Co', 'Electronics Plus', 'Furniture World', 'Accessories Inc'];
    const values = [2500, 1800, 3200, 1500, 900];
    
    return {
      labels: suppliers,
      values: values
    };
  }

  onPeriodChange() {
    this.loadSalesTrendData();
  }

  private applyFilters() {
    let filtered = [...this.transactions];

    // Filter by type
    if (this.selectedFilter !== 'all') {
      const type = this.selectedFilter === 'sales' ? 'Sale' : 'Purchase';
      filtered = filtered.filter(t => t.type === type);
    }

    // Filter by date range
    if (this.dateFrom) {
      filtered = filtered.filter(t => t.date >= this.dateFrom);
    }
    if (this.dateTo) {
      filtered = filtered.filter(t => t.date <= this.dateTo);
    }

    // Filter by search query
    if (this.searchQuery) {
      const query = this.searchQuery.toLowerCase();
      filtered = filtered.filter(t =>
        t.id.toLowerCase().includes(query) ||
        t.product.toLowerCase().includes(query) ||
        t.user.toLowerCase().includes(query)
      );
    }

    this.filteredTransactions = filtered;
    this.updatePagination();
  }

  private updatePagination() {
    this.pagination.total = this.filteredTransactions.length;
    this.pagination.totalPages = Math.ceil(this.pagination.total / this.pagination.pageSize);
  }

  get totalSales(): number {
    return this.transactions
      .filter(t => t.type === 'Sale' && t.status === 'Completed')
      .reduce((sum, t) => sum + t.amount, 0);
  }

  get totalPurchases(): number {
    return this.transactions
      .filter(t => t.type === 'Purchase' && t.status === 'Completed')
      .reduce((sum, t) => sum + t.amount, 0);
  }

  get completedCount(): number {
    return this.transactions.filter(t => t.status === 'Completed').length;
  }

  get pendingCount(): number {
    return this.transactions.filter(t => t.status === 'Pending').length;
  }

  onFilterChange() {
    this.loadData();
  }

  onDateFilterChange() {
    this.loadData();
  }

  onSearchChange(event: Event) {
    const target = event.target as HTMLInputElement;
    this.searchQuery = target.value;
    // Remove auto-search on input change, only search on button click or Enter key
  }

  onSearch() {
    this.loadData();
  }

  clearFilters() {
    this.searchQuery = '';
    this.selectedFilter = 'all';
    this.dateFrom = '';
    this.dateTo = '';
    this.selectedPeriod = '30d';
    this.loadData();
    this.loadChartData();
  }

  viewDetails(transaction: Transaction) {
    this.selectedTransaction = transaction;
    this.showDetailsModal = true;
  }

  closeDetailsModal() {
    this.showDetailsModal = false;
    this.selectedTransaction = null;
  }

  exportTransaction(transaction: Transaction) {
    // Export individual transaction data as CSV
    const csvContent = this.generateTransactionCSV(transaction);
    this.downloadCSV(csvContent, `transaction-${transaction.id}.csv`);
  }

  private generateTransactionCSV(transaction: Transaction): string {
    const headers = ['ID', 'Type', 'Product', 'Quantity', 'Amount', 'User', 'Status', 'Date'];
    const values = [
      transaction.id,
      transaction.type,
      transaction.product,
      transaction.quantity.toString(),
      `$${transaction.amount.toFixed(2)}`,
      transaction.user,
      transaction.status,
      transaction.date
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

  exportAllTransactions() {
    // Export all filtered transactions as CSV
    const csvContent = this.generateAllTransactionsCSV();
    const today = new Date().toISOString().split('T')[0];
    this.downloadCSV(csvContent, `transactions-${today}.csv`);
  }

  private generateAllTransactionsCSV(): string {
    const headers = ['ID', 'Type', 'Product', 'Quantity', 'Amount', 'User', 'Status', 'Date'];
    const rows = this.filteredTransactions.map(transaction => [
      transaction.id,
      transaction.type,
      transaction.product,
      transaction.quantity.toString(),
      `$${transaction.amount.toFixed(2)}`,
      transaction.user,
      transaction.status,
      transaction.date
    ]);
    
    const csvContent = [headers.join(','), ...rows.map(row => row.join(','))].join('\n');
    return csvContent;
  }

  getTypeBadgeClass(type: string): string {
    return type === 'Sale' ? 'badge-success' : 'badge-warning';
  }

  getStatusBadgeClass(status: string): string {
    switch (status) {
      case 'Completed': return 'badge-success';
      case 'Pending': return 'badge-warning';
      case 'Cancelled': return 'badge-danger';
      default: return 'badge-default';
    }
  }

  onPageChange(page: number) {
    this.pagination.page = page;
    this.loadData();
  }

  onPageSizeChange(pageSize: number) {
    this.pagination.pageSize = pageSize;
    this.pagination.page = 1;
    this.loadData();
  }

  onSortChange(sort: { column: string; direction: 'asc' | 'desc' }) {
    this.filteredTransactions.sort((a, b) => {
      const aVal = this.getNestedValue(a, sort.column);
      const bVal = this.getNestedValue(b, sort.column);
      
      if (sort.direction === 'asc') {
        return aVal > bVal ? 1 : -1;
      } else {
        return aVal < bVal ? 1 : -1;
      }
    });
  }

  onRowSelect(selectedRows: Transaction[]) {
    console.log('Selected rows:', selectedRows);
  }

  private getNestedValue(obj: any, path: string): any {
    return path.split('.').reduce((o, p) => o?.[p], obj);
  }

  get isAdmin(): boolean {
    return this.currentUser?.role === 'admin';
  }

  private setTableActions() {
    if (this.isAdmin) {
      this.tableActions = [
        { label: 'View Transaction', icon: 'view', color: 'primary', onClick: (row) => this.viewDetails(row) },
        { label: 'Edit Transaction', icon: 'edit', color: 'primary', onClick: (row) => this.editTransaction(row) },
        { label: 'Delete Transaction', icon: 'delete', color: 'danger', onClick: (row) => this.deleteTransaction(row) }
      ];
    } else {
      this.tableActions = [
        { label: 'View Transaction', icon: 'view', color: 'primary', onClick: (row) => this.viewDetails(row) },
        { label: 'Export Transaction', icon: 'download', color: 'secondary', onClick: (row) => this.exportTransaction(row) }
      ];
    }
  }

  editTransaction(transaction: Transaction) {
    // For admin users, edit transaction functionality
    console.log('Edit transaction:', transaction);
    // TODO: Implement edit transaction modal
  }

  deleteTransaction(transaction: Transaction) {
    // For admin users, delete transaction functionality
    if (confirm(`Are you sure you want to delete transaction "${transaction.id}"?`)) {
      const index = this.transactions.findIndex(t => t.id === transaction.id);
      if (index > -1) {
        this.transactions.splice(index, 1);
        this.loadData();
      }
    }
  }
}