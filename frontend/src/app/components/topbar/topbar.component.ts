import { Component, Input, Output, EventEmitter, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ThemeService } from '../../services/theme.service';
import { AnimationService } from '../../services/animation.service';

export interface Notification {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
  timestamp: Date;
  isRead: boolean;
}

@Component({
  selector: 'app-topbar',
  templateUrl: './topbar.component.html',
  styleUrls: ['./topbar.component.scss']
})
export class TopbarComponent implements OnInit {
  @Input() isSidebarCollapsed = false;
  @Output() toggleSidebar = new EventEmitter<void>();
  @Output() searchQuery = new EventEmitter<string>();

  currentUser: any = null;
  isDarkMode = false;
  searchValue = '';
  showNotifications = false;
  showUserMenu = false;

  notifications: Notification[] = [
    {
      id: '1',
      title: 'Low Stock Alert',
      message: '5 items are running low on stock',
      type: 'warning',
      timestamp: new Date(Date.now() - 1000 * 60 * 30), // 30 minutes ago
      isRead: false
    },
    {
      id: '2',
      title: 'New Order',
      message: 'Order #12345 has been placed',
      type: 'info',
      timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2), // 2 hours ago
      isRead: true
    },
    {
      id: '3',
      title: 'System Update',
      message: 'System has been updated to version 1.2.0',
      type: 'success',
      timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24), // 1 day ago
      isRead: true
    }
  ];

  constructor(
    private router: Router,
    private themeService: ThemeService,
    private animationService: AnimationService
  ) {}

  ngOnInit() {
    this.loadUserData();
    this.themeService.theme$.subscribe(theme => {
      this.isDarkMode = theme === 'dark';
    });
  }

  private loadUserData() {
    const userStr = localStorage.getItem('user');
    if (userStr) {
      this.currentUser = JSON.parse(userStr);
    }
  }

  onToggleSidebar() {
    this.toggleSidebar.emit();
  }

  onSearchChange(event: Event) {
    const target = event.target as HTMLInputElement;
    this.searchValue = target.value;
    this.searchQuery.emit(target.value);
  }

  onSearchClear() {
    this.searchValue = '';
    this.searchQuery.emit('');
  }

  onToggleNotifications() {
    this.showNotifications = !this.showNotifications;
    this.showUserMenu = false;
  }

  onToggleUserMenu() {
    this.showUserMenu = !this.showUserMenu;
    this.showNotifications = false;
  }

  onNotificationClick(notification: Notification) {
    notification.isRead = true;
  }

  onMarkAllAsRead() {
    this.notifications.forEach(notification => {
      notification.isRead = true;
    });
  }

  onLogout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    localStorage.removeItem('refresh_token');
    sessionStorage.clear();
    window.location.href = '/login';
  }

  onProfile() {
    this.router.navigate(['/profile']);
    this.showUserMenu = false;
  }

  onSettings() {
    this.router.navigate(['/settings-management']);
    this.showUserMenu = false;
  }

  onToggleTheme() {
    this.themeService.toggleTheme();
  }

  getUnreadCount(): number {
    return this.notifications.filter(n => !n.isRead).length;
  }

  getRelativeTime(timestamp: Date): string {
    const now = new Date();
    const diff = now.getTime() - timestamp.getTime();
    const minutes = Math.floor(diff / (1000 * 60));
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));

    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    return `${days}d ago`;
  }

  getNotificationIcon(type: string): string {
    switch (type) {
      case 'success': return 'CheckCircle';
      case 'warning': return 'AlertTriangle';
      case 'error': return 'XCircle';
      default: return 'Info';
    }
  }

  getAnimationConfig(preset: string) {
    return this.animationService.getAnimationConfig(preset as any);
  }

  shouldAnimate() {
    return this.animationService.shouldAnimate();
  }

  trackByNotificationId(index: number, notification: Notification): string {
    return notification.id;
  }
}