import { Component, OnInit, HostBinding } from '@angular/core';
import { Router } from '@angular/router';
import { trigger, state, style, transition, animate, keyframes } from '@angular/animations';
import { ThemeService } from '../services/theme.service';
import { environment } from '../../environments/environment';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss'],
  animations: [
    trigger('fadeInUp', [
      transition(':enter', [
        style({ opacity: 0, transform: 'translateY(30px)' }),
        animate('600ms cubic-bezier(0.2, 0.9, 0.3, 1)', style({ opacity: 1, transform: 'translateY(0)' }))
      ])
    ]),
    trigger('formAnimation', [
      transition(':enter', [
        style({ opacity: 0, transform: 'translateY(20px)' }),
        animate('400ms 200ms cubic-bezier(0.2, 0.9, 0.3, 1)', style({ opacity: 1, transform: 'translateY(0)' }))
      ])
    ]),
    trigger('shakeAnimation', [
      transition(':enter', [
        animate('500ms cubic-bezier(0.68, -0.55, 0.265, 1.55)', keyframes([
          style({ transform: 'translateX(0)', offset: 0 }),
          style({ transform: 'translateX(-10px)', offset: 0.1 }),
          style({ transform: 'translateX(10px)', offset: 0.2 }),
          style({ transform: 'translateX(-10px)', offset: 0.3 }),
          style({ transform: 'translateX(10px)', offset: 0.4 }),
          style({ transform: 'translateX(-5px)', offset: 0.5 }),
          style({ transform: 'translateX(5px)', offset: 0.6 }),
          style({ transform: 'translateX(-2px)', offset: 0.7 }),
          style({ transform: 'translateX(2px)', offset: 0.8 }),
          style({ transform: 'translateX(0)', offset: 1 })
        ]))
      ])
    ])
  ]
})
export class LoginComponent implements OnInit {
  email: string = '';
  password: string = '';
  rememberMe: boolean = false;
  isLoading: boolean = false;
  showPassword: boolean = false;
  errorMessage: string = '';
  emailError: string = '';
  passwordError: string = '';

  constructor(
    private router: Router,
    private themeService: ThemeService
  ) {}

  ngOnInit() {
    this.checkAuth();
  }

  private checkAuth() {
    const token = localStorage.getItem('token');
    if (token) {
      this.router.navigate(['/dashboard']);
    }
  }

  togglePasswordVisibility() {
    this.showPassword = !this.showPassword;
  }


  validateEmail(): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!this.email) {
      this.emailError = 'Email is required';
      return false;
    } else if (!emailRegex.test(this.email)) {
      this.emailError = 'Please enter a valid email address';
      return false;
    } else {
      this.emailError = '';
      return true;
    }
  }

  validatePassword(): boolean {
    if (!this.password) {
      this.passwordError = 'Password is required';
      return false;
    } else if (this.password.length < 6) {
      this.passwordError = 'Password must be at least 6 characters';
      return false;
    } else {
      this.passwordError = '';
      return true;
    }
  }

  clearError(field?: string) {
    if (field === 'email') {
      this.emailError = '';
    } else if (field === 'password') {
      this.passwordError = '';
    } else {
      this.errorMessage = '';
    }
  }

  async login() {
    // Clear previous errors
    this.clearError();
    this.emailError = '';
    this.passwordError = '';

    // Validate form
    const isEmailValid = this.validateEmail();
    const isPasswordValid = this.validatePassword();

    if (!isEmailValid || !isPasswordValid) {
      return;
    }

    this.isLoading = true;

    try {
      const response = await fetch(`${environment.apiBaseUrl}/api/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: this.email,
          password: this.password
        })
      });

      if (response.ok) {
        const data = await response.json();
        // Store token and user data
        localStorage.setItem('token', data.token);
        localStorage.setItem('refresh_token', data.refresh_token);
        localStorage.setItem('user', JSON.stringify(data.user));
        
        if (this.rememberMe) {
          localStorage.setItem('rememberMe', 'true');
        }

        // Redirect based on user role
        if (data.user.role === 'admin') {
          this.router.navigate(['/admin-dashboard']);
        } else {
          this.router.navigate(['/dashboard']);
        }
      } else {
        // Handle different response types
        if (response.status === 429) {
          this.errorMessage = 'Too many login attempts. Please wait a few minutes before trying again.';
        } else {
          try {
            const data = await response.json();
            this.errorMessage = data.message || 'Login failed. Please check your credentials.';
          } catch (jsonError) {
            // If response is not JSON, use status text
            this.errorMessage = `Login failed: ${response.statusText || 'Unknown error'}`;
          }
        }
      }
    } catch (error) {
      console.error('Login error:', error);
      this.errorMessage = 'Network error. Please check your connection and try again.';
    } finally {
      this.isLoading = false;
    }
  }

  async loginAsAdmin() {
    this.email = 'admin@inventory.com';
    this.password = 'Admin123!';
    this.rememberMe = true;
    await this.login();
  }

  async loginAsUser() {
    this.email = 'user@inventory.com';
    this.password = 'User123!';
    this.rememberMe = true;
    await this.login();
  }

  onForgotPassword(event: Event) {
    event.preventDefault();
    // Future implementation for forgot password
    alert('Forgot password functionality will be implemented soon. Please contact your administrator.');
  }

  onRegister(event: Event) {
    event.preventDefault();
    // Future implementation for registration
    alert('Registration functionality will be implemented soon. Please contact your administrator.');
  }
}