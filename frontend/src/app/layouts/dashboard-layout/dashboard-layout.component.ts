import { Component, OnInit, HostBinding } from '@angular/core';
import { ThemeService } from '../../services/theme.service';

@Component({
  selector: 'app-dashboard-layout',
  templateUrl: './dashboard-layout.component.html',
  styleUrls: ['./dashboard-layout.component.scss']
})
export class DashboardLayoutComponent implements OnInit {
  isSidebarCollapsed = false;

  @HostBinding('class') get themeClass() {
    return this.themeService.getCurrentTheme();
  }

  constructor(public themeService: ThemeService) {}

  ngOnInit() {
    // Load theme on initialization
  }

  toggleSidebar() {
    this.isSidebarCollapsed = !this.isSidebarCollapsed;
  }
}