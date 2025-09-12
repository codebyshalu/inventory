import { Component, OnInit, HostBinding } from '@angular/core';
import { ThemeService } from '../../services/theme.service';

@Component({
  selector: 'app-auth-layout',
  templateUrl: './auth-layout.component.html',
  styleUrls: ['./auth-layout.component.scss']
})
export class AuthLayoutComponent implements OnInit {
  @HostBinding('class') get themeClass() {
    return this.themeService.getCurrentTheme();
  }

  constructor(private themeService: ThemeService) {}

  ngOnInit() {
    // Load theme on initialization
  }

  get isDarkMode(): boolean {
    return this.themeService.isDarkMode();
  }

  toggleTheme() {
    this.themeService.toggleTheme();
  }
}