import { Component, OnInit, HostBinding } from '@angular/core';
import { Router } from '@angular/router';
import { ThemeService } from '../services/theme.service';

interface ActivityItem {
  description: string;
  timestamp: string;
}

@Component({
  selector: 'app-profile',
  templateUrl: './profile.component.html',
  styleUrls: ['./profile.component.scss']
})
export class ProfileComponent implements OnInit {
  currentUser: any = null;
  twoFactorEnabled = false;
  selectedLanguage = 'en';
  recentActivity: ActivityItem[] = [];

  @HostBinding('class') get themeClass() {
    return this.themeService.getCurrentTheme();
  }

  constructor(
    private router: Router,
    public themeService: ThemeService
  ) {}

  ngOnInit() {
    this.loadCurrentUser();
    this.loadRecentActivity();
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

  loadRecentActivity() {
    // Mock recent activity data
    this.recentActivity = [
      {
        description: 'Logged into the system',
        timestamp: '2 hours ago'
      },
      {
        description: 'Updated profile information',
        timestamp: '1 day ago'
      },
      {
        description: 'Changed password',
        timestamp: '3 days ago'
      },
      {
        description: 'Viewed inventory report',
        timestamp: '1 week ago'
      }
    ];
  }

  getInitials(): string {
    if (!this.currentUser) return 'U';
    const firstName = this.currentUser.first_name || '';
    const lastName = this.currentUser.last_name || '';
    return (firstName.charAt(0) + lastName.charAt(0)).toUpperCase() || 'U';
  }

  getMemberSince(): string {
    // Mock member since date
    return 'January 2024';
  }

  onEditProfile() {
    // TODO: Implement edit profile functionality
    console.log('Edit profile clicked');
  }

  onChangePassword() {
    // TODO: Implement change password functionality
    console.log('Change password clicked');
  }

  onToggle2FA() {
    this.twoFactorEnabled = !this.twoFactorEnabled;
    // TODO: Implement 2FA toggle functionality
    console.log('2FA toggled:', this.twoFactorEnabled);
  }

  onEmailSettings() {
    // TODO: Implement email settings functionality
    console.log('Email settings clicked');
  }

  onToggleTheme() {
    this.themeService.toggleTheme();
  }
}