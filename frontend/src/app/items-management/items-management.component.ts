import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { TableColumn, TableAction, PaginationInfo } from '../components/data-table/data-table.component';
import { ModalButton } from '../components/modal/modal.component';

interface Product {
  id: number;
  name: string;
  category: string;
  quantity: number;
  supplier: string;
  price: number;
  sku?: string;
  description?: string;
  status: 'In Stock' | 'Low Stock' | 'Out of Stock';
}

interface Category {
  id: number;
  name: string;
  totalProducts: number;
}

@Component({
  selector: 'app-items-management',
  templateUrl: './items-management.component.html',
  styleUrls: ['./items-management.component.scss']
})
export class ItemsManagementComponent implements OnInit {
  loading = false;
  showModal = false;
  modalLoading = false;
  editingProduct: Product | null = null;
  searchQuery = '';
  currentUser: any = null;

  // Sample data
  products: Product[] = [
    { id: 1, name: 'Laptop', category: 'Electronics', quantity: 25, supplier: 'Tech Corp', price: 750, sku: 'LAP-001', description: 'High-performance laptop', status: 'In Stock' },
    { id: 2, name: 'Desk Chair', category: 'Furniture', quantity: 10, supplier: 'FurniCo', price: 120, sku: 'CHAIR-001', description: 'Ergonomic office chair', status: 'In Stock' },
    { id: 3, name: 'Mouse', category: 'Accessories', quantity: 5, supplier: 'Tech Corp', price: 15, sku: 'MOUSE-001', description: 'Wireless mouse', status: 'Low Stock' },
    { id: 4, name: 'Monitor', category: 'Electronics', quantity: 0, supplier: 'Tech Corp', price: 300, sku: 'MON-001', description: '24-inch monitor', status: 'Out of Stock' },
    { id: 5, name: 'Keyboard', category: 'Accessories', quantity: 15, supplier: 'Tech Corp', price: 45, sku: 'KEY-001', description: 'Mechanical keyboard', status: 'In Stock' }
  ];

  categories: Category[] = [
    { id: 1, name: 'Electronics', totalProducts: 40 },
    { id: 2, name: 'Furniture', totalProducts: 15 },
    { id: 3, name: 'Accessories', totalProducts: 25 }
  ];

  filteredProducts: Product[] = [];

  productForm = {
    name: '',
    category: '',
    quantity: 0,
    supplier: '',
    price: 0,
    sku: '',
    description: ''
  };

  tableColumns: TableColumn[] = [
    { key: 'name', label: 'Product Name', sortable: true, type: 'text' },
    { key: 'category', label: 'Category', sortable: true, type: 'text' },
    { key: 'quantity', label: 'Quantity', sortable: true, type: 'number', align: 'center' },
    { key: 'supplier', label: 'Supplier', sortable: true, type: 'text' },
    { key: 'price', label: 'Price', sortable: true, type: 'number', align: 'right' },
    { key: 'status', label: 'Status', sortable: true, type: 'badge', align: 'center' }
  ];

  tableActions: TableAction[] = [];

  pagination: PaginationInfo = {
    page: 1,
    pageSize: 10,
    total: 0,
    totalPages: 0
  };

  modalButtons: ModalButton[] = [
    { label: 'Cancel', type: 'secondary', onClick: () => this.closeModal() },
    { label: 'Save Product', type: 'primary', onClick: () => this.saveProduct() }
  ];

  closeOnlyButtons: ModalButton[] = [
    { label: 'Close', type: 'secondary', onClick: () => this.closeModal() }
  ];

  constructor(private router: Router) {}

  ngOnInit() {
    this.checkAuth();
    this.setTableActions();
    this.loadData();
  }

  private checkAuth() {
    const userStr = localStorage.getItem('user');
    const token = localStorage.getItem('token');
    
    if (!userStr || !token) {
      this.router.navigate(['/login']);
      return;
    }

    // Allow both admin and regular users to access products
    // Admin users will see full management features
    // Regular users will see read-only or limited features
    const user = JSON.parse(userStr);
    this.currentUser = user;
  }

  private loadData() {
    this.loading = true;
    // Simulate API call
    setTimeout(() => {
      this.filteredProducts = [...this.products];
      this.updatePagination();
      this.loading = false;
    }, 1000);
  }

  private updatePagination() {
    this.pagination.total = this.filteredProducts.length;
    this.pagination.totalPages = Math.ceil(this.pagination.total / this.pagination.pageSize);
  }

  get lowStockCount(): number {
    return this.products.filter(p => p.status === 'Low Stock').length;
  }

  get totalValue(): number {
    return this.products.reduce((sum, p) => sum + (p.price * p.quantity), 0);
  }

  openAddModal() {
    this.editingProduct = null;
    this.productForm = {
      name: '',
      category: '',
      quantity: 0,
      supplier: '',
      price: 0,
      sku: '',
      description: ''
    };
    this.showModal = true;
  }

  editProduct(product: Product) {
    this.editingProduct = product;
    this.productForm = {
      name: product.name,
      category: product.category,
      quantity: product.quantity,
      supplier: product.supplier,
      price: product.price,
      sku: product.sku || '',
      description: product.description || ''
    };
    this.showModal = true;
  }

  deleteProduct(product: Product) {
    if (confirm(`Are you sure you want to delete "${product.name}"?`)) {
      const index = this.products.findIndex(p => p.id === product.id);
      if (index > -1) {
        this.products.splice(index, 1);
        this.loadData();
      }
    }
  }

  closeModal() {
    this.showModal = false;
    this.editingProduct = null;
  }

  saveProduct() {
    if (!this.productForm.name || !this.productForm.category || !this.productForm.supplier) {
      alert('Please fill in all required fields');
      return;
    }

    this.modalLoading = true;

    // Simulate API call
    setTimeout(() => {
      const product: Product = {
        id: this.editingProduct?.id || Date.now(),
        name: this.productForm.name,
        category: this.productForm.category,
        quantity: this.productForm.quantity,
        supplier: this.productForm.supplier,
        price: this.productForm.price,
        sku: this.productForm.sku,
        description: this.productForm.description,
        status: this.getProductStatus(this.productForm.quantity)
      };

      if (this.editingProduct) {
        const index = this.products.findIndex(p => p.id === product.id);
        if (index > -1) {
          this.products[index] = product;
        }
      } else {
        this.products.push(product);
      }

      this.modalLoading = false;
      this.closeModal();
      this.loadData();
    }, 1000);
  }

  private getProductStatus(quantity: number): 'In Stock' | 'Low Stock' | 'Out of Stock' {
    if (quantity === 0) return 'Out of Stock';
    if (quantity <= 10) return 'Low Stock';
    return 'In Stock';
  }

  getStatusClass(status: string): string {
    switch (status) {
      case 'In Stock':
        return 'status-in-stock';
      case 'Low Stock':
        return 'status-low-stock';
      case 'Out of Stock':
        return 'status-out-of-stock';
      default:
        return 'status-default';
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
    this.filteredProducts.sort((a, b) => {
      const aVal = this.getNestedValue(a, sort.column);
      const bVal = this.getNestedValue(b, sort.column);
      
      if (sort.direction === 'asc') {
        return aVal > bVal ? 1 : -1;
      } else {
        return aVal < bVal ? 1 : -1;
      }
    });
  }

  onSearchChange(query: string) {
    this.searchQuery = query;
    this.filteredProducts = this.products.filter(product =>
      product.name.toLowerCase().includes(query.toLowerCase()) ||
      product.category.toLowerCase().includes(query.toLowerCase()) ||
      product.supplier.toLowerCase().includes(query.toLowerCase())
    );
    this.updatePagination();
  }

  onRowSelect(selectedRows: Product[]) {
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
        { label: 'View Details', icon: 'view', color: 'primary', onClick: (row) => this.viewProduct(row) },
        { label: 'Edit Product', icon: 'edit', color: 'primary', onClick: (row) => this.editProduct(row) },
        { label: 'Delete Product', icon: 'delete', color: 'danger', onClick: (row) => this.deleteProduct(row) }
      ];
    } else {
      this.tableActions = [
        { label: 'View Details', icon: 'view', color: 'primary', onClick: (row) => this.viewProduct(row) },
        { label: 'Export', icon: 'download', color: 'secondary', onClick: (row) => this.exportProduct(row) }
      ];
    }
  }

  viewProduct(product: Product) {
    // Show product details in a modal (read-only for regular users, editable for admin)
    this.editingProduct = product;
    this.productForm = {
      name: product.name,
      category: product.category,
      quantity: product.quantity,
      supplier: product.supplier,
      price: product.price,
      sku: product.sku || '',
      description: product.description || ''
    };
    this.showModal = true;
  }

  exportProduct(product: Product) {
    // Export product data as CSV
    const csvContent = this.generateProductCSV(product);
    this.downloadCSV(csvContent, `product-${product.name.replace(/\s+/g, '-').toLowerCase()}.csv`);
  }

  private generateProductCSV(product: Product): string {
    const headers = ['Name', 'Category', 'Quantity', 'Price', 'SKU', 'Status', 'Supplier'];
    const values = [
      product.name,
      product.category,
      product.quantity.toString(),
      `$${product.price.toFixed(2)}`,
      product.sku,
      product.status,
      product.supplier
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

  exportAllProducts() {
    // Export all filtered products as CSV
    const csvContent = this.generateAllProductsCSV();
    this.downloadCSV(csvContent, 'products-export.csv');
  }

  private generateAllProductsCSV(): string {
    const headers = ['Name', 'Category', 'Quantity', 'Price', 'SKU', 'Status', 'Supplier'];
    const rows = this.filteredProducts.map(product => [
      product.name,
      product.category,
      product.quantity.toString(),
      `$${product.price.toFixed(2)}`,
      product.sku,
      product.status,
      product.supplier
    ]);
    
    const csvContent = [headers.join(','), ...rows.map(row => row.join(','))].join('\n');
    return csvContent;
  }
}