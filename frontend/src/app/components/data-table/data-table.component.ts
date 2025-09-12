import { Component, Input, Output, EventEmitter, OnInit } from '@angular/core';

export interface TableColumn {
  key: string;
  label: string;
  sortable?: boolean;
  type?: 'text' | 'number' | 'date' | 'badge' | 'actions';
  width?: string;
  align?: 'left' | 'center' | 'right';
}

export interface TableAction {
  label: string;
  icon: string;
  color?: 'primary' | 'secondary' | 'success' | 'warning' | 'danger';
  onClick: (row: any) => void;
}

export interface PaginationInfo {
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}

@Component({
  selector: 'app-data-table',
  templateUrl: './data-table.component.html',
  styleUrls: ['./data-table.component.scss']
})
export class DataTableComponent implements OnInit {
  @Input() columns: TableColumn[] = [];
  @Input() data: any[] = [];
  @Input() loading = false;
  @Input() pagination: PaginationInfo | null = null;
  @Input() searchable = true;
  @Input() searchPlaceholder = 'Search...';
  @Input() actions: TableAction[] = [];
  @Input() selectable = false;
  @Input() emptyMessage = 'No data available';

  @Output() pageChange = new EventEmitter<number>();
  @Output() pageSizeChange = new EventEmitter<number>();
  @Output() sortChange = new EventEmitter<{ column: string; direction: 'asc' | 'desc' }>();
  @Output() searchChange = new EventEmitter<string>();
  @Output() rowSelect = new EventEmitter<any>();

  searchValue = '';
  sortColumn = '';
  sortDirection: 'asc' | 'desc' = 'asc';
  selectedRows = new Set<any>();

  constructor() {}

  ngOnInit() {}

  onSearchChange(event: Event) {
    const target = event.target as HTMLInputElement;
    this.searchValue = target.value;
    this.searchChange.emit(target.value);
  }

  onSearchClear() {
    this.searchValue = '';
    this.searchChange.emit('');
  }

  onSort(column: string) {
    if (this.sortColumn === column) {
      this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortColumn = column;
      this.sortDirection = 'asc';
    }
    this.sortChange.emit({ column, direction: this.sortDirection });
  }

  onPageChange(page: number) {
    this.pageChange.emit(page);
  }

  onPageSizeChange(event: Event) {
    const target = event.target as HTMLSelectElement;
    const pageSize = +target.value;
    this.pageSizeChange.emit(pageSize);
  }

  onRowSelect(row: any, event: Event) {
    const target = event.target as HTMLInputElement;
    if (target.checked) {
      this.selectedRows.add(row);
    } else {
      this.selectedRows.delete(row);
    }
    this.rowSelect.emit(Array.from(this.selectedRows));
  }

  onSelectAll(event: Event) {
    const target = event.target as HTMLInputElement;
    if (target.checked) {
      this.data.forEach(row => this.selectedRows.add(row));
    } else {
      this.selectedRows.clear();
    }
    this.rowSelect.emit(Array.from(this.selectedRows));
  }

  isRowSelected(row: any): boolean {
    return this.selectedRows.has(row);
  }

  isAllSelected(): boolean {
    return this.data.length > 0 && this.selectedRows.size === this.data.length;
  }

  isIndeterminate(): boolean {
    return this.selectedRows.size > 0 && this.selectedRows.size < this.data.length;
  }

  getSortIcon(column: string): string {
    if (this.sortColumn !== column) return '↕️';
    return this.sortDirection === 'asc' ? '↑' : '↓';
  }

  getCellValue(row: any, column: TableColumn): any {
    const keys = column.key.split('.');
    let value = row;
    for (const key of keys) {
      value = value?.[key];
    }
    return value;
  }

  formatCellValue(value: any, column: TableColumn): string {
    if (value === null || value === undefined) return '';

    switch (column.type) {
      case 'date':
        return new Date(value).toLocaleDateString();
      case 'number':
        return typeof value === 'number' ? value.toLocaleString() : value;
      case 'badge':
        return value;
      default:
        return String(value);
    }
  }

  getBadgeClass(value: any, column: TableColumn): string {
    if (column.type !== 'badge') return '';
    
    const lowerValue = String(value).toLowerCase();
    if (lowerValue.includes('active') || lowerValue.includes('completed') || lowerValue.includes('success')) {
      return 'badge-success';
    }
    if (lowerValue.includes('inactive') || lowerValue.includes('pending') || lowerValue.includes('warning')) {
      return 'badge-warning';
    }
    if (lowerValue.includes('error') || lowerValue.includes('failed') || lowerValue.includes('danger')) {
      return 'badge-danger';
    }
    return 'badge-default';
  }

  getActionClass(action: TableAction): string {
    switch (action.color) {
      case 'primary': return 'action-primary';
      case 'secondary': return 'action-secondary';
      case 'success': return 'action-success';
      case 'warning': return 'action-warning';
      case 'danger': return 'action-danger';
      default: return 'action-default';
    }
  }

  getPageNumbers(): number[] {
    if (!this.pagination) return [];
    
    const current = this.pagination.page;
    const total = this.pagination.totalPages;
    const pages: number[] = [];
    
    // Always show first page
    if (current > 3) {
      pages.push(1);
      if (current > 4) pages.push(-1); // Ellipsis
    }
    
    // Show pages around current page
    const start = Math.max(1, current - 2);
    const end = Math.min(total, current + 2);
    
    for (let i = start; i <= end; i++) {
      pages.push(i);
    }
    
    // Always show last page
    if (current < total - 2) {
      if (current < total - 3) pages.push(-1); // Ellipsis
      pages.push(total);
    }
    
    return pages;
  }

  trackByColumnKey(index: number, column: TableColumn): string {
    return column.key;
  }

  trackByRowId(index: number, row: any): any {
    return row.id || index;
  }

  trackByActionLabel(index: number, action: TableAction): string {
    return action.label;
  }

  getMinValue(a: number, b: number): number {
    return Math.min(a, b);
  }
}