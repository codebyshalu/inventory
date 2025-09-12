import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ThemeService } from '../services/theme.service';

interface Settings {
  general: {
    appName: string;
    companyName: string;
    timezone: string;
    currency: string;
  };
  preferences: {
    darkMode: boolean;
    language: string;
    dateFormat: string;
    notifications: boolean;
  };
  notifications: {
    email: {
      lowStock: boolean;
      newOrders: boolean;
      systemUpdates: boolean;
    };
    inApp: {
      sound: boolean;
      desktop: boolean;
    };
  };
}

interface Tab {
  id: string;
  label: string;
  icon: string;
}

@Component({
  selector: 'app-settings-management',
  templateUrl: './settings-management.component.html',
  styleUrls: ['./settings-management.component.scss']
})
export class SettingsManagementComponent implements OnInit {
  activeTab = 'general';
  currentUser: any = null;
  
  tabs: Tab[] = [
    { id: 'general', label: 'General', icon: 'M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z M15 12a3 3 0 11-6 0 3 3 0 016 0z' },
    { id: 'preferences', label: 'Preferences', icon: 'M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z' },
    { id: 'notifications', label: 'Notifications', icon: 'M15 17h5l-5 5v-5zM4.828 7l2.586 2.586a2 2 0 002.828 0L16 7H4.828zM4 5h16a2 2 0 012 2v10a2 2 0 01-2 2H4a2 2 0 01-2-2V7a2 2 0 012-2z' },
    { id: 'account', label: 'Account', icon: 'M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z' }
  ];

  settings: Settings = {
    general: {
      appName: 'Inventory Management System',
      companyName: 'Your Company Name',
      timezone: 'UTC',
      currency: 'USD'
    },
    preferences: {
      darkMode: false,
      language: 'en',
      dateFormat: 'MM/DD/YYYY',
      notifications: true
    },
    notifications: {
      email: {
        lowStock: true,
        newOrders: true,
        systemUpdates: false
      },
      inApp: {
        sound: true,
        desktop: true
      }
    }
  };

  passwordForm = {
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  };

  constructor(
    private router: Router,
    private themeService: ThemeService
  ) {}

  ngOnInit() {
    this.checkAuth();
    this.setupTabs();
    this.loadSettings();
  }

  private checkAuth() {
    const userStr = localStorage.getItem('user');
    const token = localStorage.getItem('token');
    
    if (!userStr || !token) {
      this.router.navigate(['/login']);
      return;
    }

    // Allow both admin and regular users to access settings
    // Admin users will see full system settings
    // Regular users will see personal settings only
    const user = JSON.parse(userStr);
    this.currentUser = user;
  }

  private loadSettings() {
    // Load settings from localStorage or API
    const savedSettings = localStorage.getItem('appSettings');
    if (savedSettings) {
      this.settings = { ...this.settings, ...JSON.parse(savedSettings) };
    }
  }

  setActiveTab(tabId: string) {
    this.activeTab = tabId;
  }

  onThemeToggle() {
    this.themeService.toggleTheme();
  }

  changePassword() {
    if (!this.passwordForm.currentPassword || !this.passwordForm.newPassword) {
      alert('Please fill in all password fields');
      return;
    }

    if (this.passwordForm.newPassword !== this.passwordForm.confirmPassword) {
      alert('New passwords do not match');
      return;
    }

    if (this.passwordForm.newPassword.length < 8) {
      alert('New password must be at least 8 characters long');
      return;
    }

    // Simulate password change
    console.log('Changing password...');
    alert('Password changed successfully');
    
    // Reset form
    this.passwordForm = {
      currentPassword: '',
      newPassword: '',
      confirmPassword: ''
    };
  }

  saveSettings() {
    // Save settings to localStorage or API
    localStorage.setItem('appSettings', JSON.stringify(this.settings));
    console.log('Settings saved:', this.settings);
    alert('Settings saved successfully');
  }

  resetSettings() {
    if (confirm('Are you sure you want to reset all settings to defaults?')) {
      this.settings = {
        general: {
          appName: 'Inventory Management System',
          companyName: 'Your Company Name',
          timezone: 'UTC',
          currency: 'USD'
        },
        preferences: {
          darkMode: false,
          language: 'en',
          dateFormat: 'MM/DD/YYYY',
          notifications: true
        },
        notifications: {
          email: {
            lowStock: true,
            newOrders: true,
            systemUpdates: false
          },
          inApp: {
            sound: true,
            desktop: true
          }
        }
      };
      localStorage.removeItem('appSettings');
      alert('Settings reset to defaults');
    }
  }

  trackByTabId(index: number, tab: Tab): string {
    return tab.id;
  }

  get isAdmin(): boolean {
    return this.currentUser?.role === 'admin';
  }

  private setupTabs() {
    if (this.isAdmin) {
      // Admin users see all tabs including system settings
      this.tabs = [
        { id: 'general', label: 'General', icon: 'M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z M15 12a3 3 0 11-6 0 3 3 0 016 0z' },
        { id: 'preferences', label: 'Preferences', icon: 'M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z' },
        { id: 'notifications', label: 'Notifications', icon: 'M15 17h5l-5 5v-5zM4.828 7l2.586 2.586a2 2 0 002.828 0L16 7H4.828zM4 5h16a2 2 0 012 2v10a2 2 0 01-2 2H4a2 2 0 01-2-2V7a2 2 0 012-2z' },
        { id: 'account', label: 'Account', icon: 'M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z' }
      ];
    } else {
      // Regular users see only personal settings
      this.tabs = [
        { id: 'preferences', label: 'Preferences', icon: 'M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z' },
        { id: 'notifications', label: 'Notifications', icon: 'M15 17h5l-5 5v-5zM4.828 7l2.586 2.586a2 2 0 002.828 0L16 7H4.828zM4 5h16a2 2 0 012 2v10a2 2 0 01-2 2H4a2 2 0 01-2-2V7a2 2 0 012-2z' },
        { id: 'account', label: 'Account', icon: 'M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z' }
      ];
      // Set default tab for regular users
      this.activeTab = 'preferences';
    }
  }
}