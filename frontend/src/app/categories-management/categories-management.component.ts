import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { TableColumn, TableAction, PaginationInfo } from '../components/data-table/data-table.component';
import { ModalButton } from '../components/modal/modal.component';

interface Category {
  id: number;
  name: string;
  description?: string;
  parentId?: number;
  totalProducts: number;
  createdAt: string;
}

@Component({
  selector: 'app-categories-management',
  templateUrl: './categories-management.component.html',
  styleUrls: ['./categories-management.component.scss']
})
export class CategoriesManagementComponent implements OnInit {
  loading = false;
  showModal = false;
  modalLoading = false;
  editingCategory: Category | null = null;
  searchQuery = '';
  currentUser: any = null;

  // Sample data
  categories: Category[] = [
    { id: 1, name: 'Electronics', description: 'Electronic devices and components', totalProducts: 40, createdAt: '2025-01-01' },
    { id: 2, name: 'Furniture', description: 'Office and home furniture', totalProducts: 15, createdAt: '2025-01-02' },
    { id: 3, name: 'Accessories', description: 'Computer and office accessories', totalProducts: 25, createdAt: '2025-01-03' },
    { id: 4, name: 'Laptops', description: 'Portable computers', parentId: 1, totalProducts: 20, createdAt: '2025-01-04' },
    { id: 5, name: 'Desktops', description: 'Desktop computers', parentId: 1, totalProducts: 20, createdAt: '2025-01-05' }
  ];

  filteredCategories: Category[] = [];

  categoryForm = {
    name: '',
    description: '',
    parentId: null as number | null
  };

  tableColumns: TableColumn[] = [
    { key: 'name', label: 'Category Name', sortable: true, type: 'text' },
    { key: 'totalProducts', label: 'Total Products', sortable: true, type: 'number', align: 'center' },
    { key: 'description', label: 'Description', sortable: false, type: 'text' },
    { key: 'createdAt', label: 'Created', sortable: true, type: 'date', align: 'center' }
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
    { label: 'Save Category', type: 'primary', onClick: () => this.saveCategory() }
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

    // Allow both admin and regular users to access categories
    // Admin users will see full management features
    // Regular users will see read-only or limited features
    const user = JSON.parse(userStr);
    this.currentUser = user;
  }

  private loadData() {
    this.loading = true;
    // Simulate API call
    setTimeout(() => {
      this.filteredCategories = [...this.categories];
      this.updatePagination();
      this.loading = false;
    }, 1000);
  }

  private updatePagination() {
    this.pagination.total = this.filteredCategories.length;
    this.pagination.totalPages = Math.ceil(this.pagination.total / this.pagination.pageSize);
  }

  openAddModal() {
    this.editingCategory = null;
    this.categoryForm = {
      name: '',
      description: '',
      parentId: null
    };
    this.showModal = true;
  }

  editCategory(category: Category) {
    this.editingCategory = category;
    this.categoryForm = {
      name: category.name,
      description: category.description || '',
      parentId: category.parentId || null
    };
    this.showModal = true;
  }

  deleteCategory(category: Category) {
    if (confirm(`Are you sure you want to delete "${category.name}"?`)) {
      const index = this.categories.findIndex(c => c.id === category.id);
      if (index > -1) {
        this.categories.splice(index, 1);
        this.loadData();
      }
    }
  }

  closeModal() {
    this.showModal = false;
    this.editingCategory = null;
  }

  saveCategory() {
    if (!this.categoryForm.name) {
      alert('Please enter a category name');
      return;
    }

    this.modalLoading = true;

    // Simulate API call
    setTimeout(() => {
      const category: Category = {
        id: this.editingCategory?.id || Date.now(),
        name: this.categoryForm.name,
        description: this.categoryForm.description,
        parentId: this.categoryForm.parentId || undefined,
        totalProducts: this.editingCategory?.totalProducts || 0,
        createdAt: this.editingCategory?.createdAt || new Date().toISOString().split('T')[0]
      };

      if (this.editingCategory) {
        const index = this.categories.findIndex(c => c.id === category.id);
        if (index > -1) {
          this.categories[index] = category;
        }
      } else {
        this.categories.push(category);
      }

      this.modalLoading = false;
      this.closeModal();
      this.loadData();
    }, 1000);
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
    this.filteredCategories.sort((a, b) => {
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
    this.filteredCategories = this.categories.filter(category =>
      category.name.toLowerCase().includes(query.toLowerCase()) ||
      (category.description && category.description.toLowerCase().includes(query.toLowerCase()))
    );
    this.updatePagination();
  }

  onRowSelect(selectedRows: Category[]) {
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
        { label: 'View Details', icon: 'view', color: 'primary', onClick: (row) => this.viewCategory(row) },
        { label: 'Edit Category', icon: 'edit', color: 'primary', onClick: (row) => this.editCategory(row) },
        { label: 'Delete Category', icon: 'delete', color: 'danger', onClick: (row) => this.deleteCategory(row) }
      ];
    } else {
      this.tableActions = [
        { label: 'View Details', icon: 'view', color: 'primary', onClick: (row) => this.viewCategory(row) },
        { label: 'Export', icon: 'download', color: 'secondary', onClick: (row) => this.exportCategory(row) }
      ];
    }
  }

  viewCategory(category: Category) {
    // Show category details in a modal (read-only for regular users, editable for admin)
    this.editingCategory = category;
    this.categoryForm = {
      name: category.name,
      description: category.description || '',
      parentId: category.parentId || null
    };
    this.showModal = true;
  }

  exportCategory(category: Category) {
    // Export category data as CSV
    const csvContent = this.generateCategoryCSV(category);
    this.downloadCSV(csvContent, `category-${category.name.replace(/\s+/g, '-').toLowerCase()}.csv`);
  }

  private generateCategoryCSV(category: Category): string {
    const headers = ['Name', 'Description', 'Parent Category', 'Product Count'];
    const values = [
      category.name,
      category.description || 'N/A',
      category.parentId ? 'Has Parent' : 'Root Category',
      '0' // This would be calculated from actual product count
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

  exportAllCategories() {
    // Export all filtered categories as CSV
    const csvContent = this.generateAllCategoriesCSV();
    this.downloadCSV(csvContent, 'categories-export.csv');
  }

  private generateAllCategoriesCSV(): string {
    const headers = ['Name', 'Description', 'Parent Category', 'Product Count'];
    const rows = this.filteredCategories.map(category => [
      category.name,
      category.description || 'N/A',
      category.parentId ? 'Has Parent' : 'Root Category',
      '0' // This would be calculated from actual product count
    ]);
    
    const csvContent = [headers.join(','), ...rows.map(row => row.join(','))].join('\n');
    return csvContent;
  }
}