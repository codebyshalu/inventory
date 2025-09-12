import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { TableColumn, TableAction, PaginationInfo } from '../components/data-table/data-table.component';
import { ModalButton } from '../components/modal/modal.component';

interface User {
  id: number;
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  role: 'admin' | 'manager' | 'user';
  status: 'Active' | 'Inactive';
  phone?: string;
  lastLogin?: string;
  createdAt: string;
}

@Component({
  selector: 'app-user-management',
  templateUrl: './user-management.component.html',
  styleUrls: ['./user-management.component.scss']
})
export class UserManagementComponent implements OnInit {
  loading = false;
  showModal = false;
  modalLoading = false;
  editingUser: User | null = null;
  searchQuery = '';

  // Sample data
  users: User[] = [
    { id: 1, username: 'admin1', email: 'admin1@example.com', firstName: 'Admin', lastName: 'User', role: 'admin', status: 'Active', phone: '+1234567890', lastLogin: '2025-09-10', createdAt: '2025-01-01' },
    { id: 2, username: 'manager1', email: 'manager1@example.com', firstName: 'Manager', lastName: 'User', role: 'manager', status: 'Active', phone: '+1234567891', lastLogin: '2025-09-09', createdAt: '2025-01-02' },
    { id: 3, username: 'user1', email: 'user1@example.com', firstName: 'Regular', lastName: 'User', role: 'user', status: 'Active', phone: '+1234567892', lastLogin: '2025-09-08', createdAt: '2025-01-03' },
    { id: 4, username: 'user2', email: 'user2@example.com', firstName: 'Test', lastName: 'User', role: 'user', status: 'Inactive', phone: '+1234567893', createdAt: '2025-01-04' },
    { id: 5, username: 'admin2', email: 'admin2@example.com', firstName: 'Second', lastName: 'Admin', role: 'admin', status: 'Active', phone: '+1234567894', lastLogin: '2025-09-07', createdAt: '2025-01-05' }
  ];

  filteredUsers: User[] = [];

  userForm = {
    username: '',
    email: '',
    firstName: '',
    lastName: '',
    role: '',
    status: '',
    password: '',
    phone: ''
  };

  tableColumns: TableColumn[] = [
    { key: 'username', label: 'Username', sortable: true, type: 'text' },
    { key: 'role', label: 'Role', sortable: true, type: 'badge', align: 'center' },
    { key: 'email', label: 'Email', sortable: true, type: 'text' },
    { key: 'status', label: 'Status', sortable: true, type: 'badge', align: 'center' },
    { key: 'lastLogin', label: 'Last Login', sortable: true, type: 'date', align: 'center' }
  ];

  tableActions: TableAction[] = [
    { label: 'Edit User', icon: 'edit', color: 'primary', onClick: (row) => this.editUser(row) },
    { label: 'Toggle Status', icon: 'toggle', color: 'warning', onClick: (row) => this.toggleUserStatus(row) },
    { label: 'Delete User', icon: 'delete', color: 'danger', onClick: (row) => this.deleteUser(row) }
  ];

  pagination: PaginationInfo = {
    page: 1,
    pageSize: 10,
    total: 0,
    totalPages: 0
  };

  modalButtons: ModalButton[] = [
    { label: 'Cancel', type: 'secondary', onClick: () => this.closeModal() },
    { label: 'Save User', type: 'primary', onClick: () => this.saveUser() }
  ];

  constructor(private router: Router) {}

  ngOnInit() {
    this.checkAuth();
    this.loadData();
  }

  private checkAuth() {
    const userStr = localStorage.getItem('user');
    const token = localStorage.getItem('token');
    
    if (!userStr || !token) {
      this.router.navigate(['/login']);
      return;
    }

    const user = JSON.parse(userStr);
    if (user.role !== 'admin') {
      this.router.navigate(['/dashboard']);
      return;
    }
  }

  private loadData() {
    this.loading = true;
    // Simulate API call
    setTimeout(() => {
      this.filteredUsers = [...this.users];
      this.updatePagination();
      this.loading = false;
    }, 1000);
  }

  private updatePagination() {
    this.pagination.total = this.filteredUsers.length;
    this.pagination.totalPages = Math.ceil(this.pagination.total / this.pagination.pageSize);
  }

  get activeAdminsCount(): number {
    return this.users.filter(u => u.role === 'admin' && u.status === 'Active').length;
  }

  get activeUsersCount(): number {
    return this.users.filter(u => u.status === 'Active').length;
  }

  get inactiveUsersCount(): number {
    return this.users.filter(u => u.status === 'Inactive').length;
  }

  openAddModal() {
    this.editingUser = null;
    this.userForm = {
      username: '',
      email: '',
      firstName: '',
      lastName: '',
      role: '',
      status: '',
      password: '',
      phone: ''
    };
    this.showModal = true;
  }

  editUser(user: User) {
    this.editingUser = user;
    this.userForm = {
      username: user.username,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      role: user.role,
      status: user.status,
      password: '',
      phone: user.phone || ''
    };
    this.showModal = true;
  }

  toggleUserStatus(user: User) {
    const newStatus = user.status === 'Active' ? 'Inactive' : 'Active';
    if (confirm(`Are you sure you want to ${newStatus.toLowerCase()} user "${user.username}"?`)) {
      const index = this.users.findIndex(u => u.id === user.id);
      if (index > -1) {
        this.users[index].status = newStatus;
        this.loadData();
      }
    }
  }

  deleteUser(user: User) {
    if (confirm(`Are you sure you want to delete user "${user.username}"?`)) {
      const index = this.users.findIndex(u => u.id === user.id);
      if (index > -1) {
        this.users.splice(index, 1);
        this.loadData();
      }
    }
  }

  closeModal() {
    this.showModal = false;
    this.editingUser = null;
  }

  saveUser() {
    if (!this.userForm.username || !this.userForm.email || !this.userForm.firstName || !this.userForm.lastName || !this.userForm.role || !this.userForm.status) {
      alert('Please fill in all required fields');
      return;
    }

    if (!this.editingUser && !this.userForm.password) {
      alert('Please enter a password for new users');
      return;
    }

    this.modalLoading = true;

    // Simulate API call
    setTimeout(() => {
      const user: User = {
        id: this.editingUser?.id || Date.now(),
        username: this.userForm.username,
        email: this.userForm.email,
        firstName: this.userForm.firstName,
        lastName: this.userForm.lastName,
        role: this.userForm.role as 'admin' | 'manager' | 'user',
        status: this.userForm.status as 'Active' | 'Inactive',
        phone: this.userForm.phone,
        lastLogin: this.editingUser?.lastLogin,
        createdAt: this.editingUser?.createdAt || new Date().toISOString().split('T')[0]
      };

      if (this.editingUser) {
        const index = this.users.findIndex(u => u.id === user.id);
        if (index > -1) {
          this.users[index] = user;
        }
      } else {
        this.users.push(user);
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
    this.filteredUsers.sort((a, b) => {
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
    this.filteredUsers = this.users.filter(user =>
      user.username.toLowerCase().includes(query.toLowerCase()) ||
      user.email.toLowerCase().includes(query.toLowerCase()) ||
      user.firstName.toLowerCase().includes(query.toLowerCase()) ||
      user.lastName.toLowerCase().includes(query.toLowerCase())
    );
    this.updatePagination();
  }

  onRowSelect(selectedRows: User[]) {
    console.log('Selected rows:', selectedRows);
  }

  private getNestedValue(obj: any, path: string): any {
    return path.split('.').reduce((o, p) => o?.[p], obj);
  }
}