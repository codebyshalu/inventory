import { Component, OnInit, Input, Output, EventEmitter, HostBinding } from '@angular/core';
import { Router } from '@angular/router';
import { ThemeService } from '../../services/theme.service';
import { AuthService } from '../../services/auth.service';

interface MenuItem {
  name: string;
  route: string;
  icon: string;
}

@Component({
  selector: 'app-sidebar',
  templateUrl: './sidebar.component.html',
  styleUrls: ['./sidebar.component.scss']
})
export class SidebarComponent implements OnInit {
  @Input() isCollapsed = false;

  currentUser: any = null;
  showTooltip = false;
  tooltipText = '';
  tooltipX = 0;
  tooltipY = 0;

  menuItems: MenuItem[] = [
    { name: 'Dashboard', route: '/dashboard', icon: 'home' },
    { name: 'Products', route: '/items-management', icon: 'package' },
    { name: 'Categories', route: '/categories-management', icon: 'tags' },
    { name: 'Transactions', route: '/transactions-management', icon: 'arrow-left-right' },
    { name: 'Reports', route: '/reports-management', icon: 'bar-chart' },
    { name: 'Profile', route: '/profile', icon: 'user' },
    { name: 'Settings', route: '/settings-management', icon: 'settings' }
  ];

  @HostBinding('class') get themeClass() {
    return this.themeService.getCurrentTheme();
  }

  constructor(
    private router: Router,
    public themeService: ThemeService,
    private authService: AuthService
  ) {}

  ngOnInit() {
    this.loadCurrentUser();
  }

  loadCurrentUser() {
    const userStr = localStorage.getItem('user');
    if (userStr) {
      try {
        this.currentUser = JSON.parse(userStr);
      } catch (error) {
        console.error('Error parsing user data:', error);
        this.currentUser = null;
      }
    }
  }

  // Toggle functionality removed - sidebar state is now controlled by parent component

  onMouseEnter(event: MouseEvent, itemName: string) {
    if (this.isCollapsed) {
      this.tooltipText = itemName;
      const rect = (event.currentTarget as HTMLElement).getBoundingClientRect();
      this.tooltipX = rect.right + 10;
      this.tooltipY = rect.top + (rect.height / 2) - 10;
      this.showTooltip = true;
    }
  }

  onMouseLeave() {
    this.showTooltip = false;
  }

  logout() {
    this.authService.logout();
  }

  trackByMenuName(index: number, item: MenuItem): string {
    return item.name;
  }
}