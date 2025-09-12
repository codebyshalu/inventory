import { Injectable } from '@angular/core';
import { Router } from '@angular/router';

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  constructor(private router: Router) { }

  logout() {
    try {
      // Clear all authentication data
      localStorage.removeItem('token');
      localStorage.removeItem('refresh_token');
      localStorage.removeItem('user');
      
      // Clear any session storage as well
      sessionStorage.clear();
      
      console.log('Logging out, clearing all data');
      
      // Redirect directly to login page instead of reloading
      // This ensures we go to login page regardless of current route
      window.location.href = '/login';
    } catch (error) {
      console.error('Logout error:', error);
      // Fallback: clear everything and redirect to login
      localStorage.clear();
      sessionStorage.clear();
      window.location.href = '/login';
    }
  }

  isAuthenticated(): boolean {
    const token = localStorage.getItem('token');
    const user = localStorage.getItem('user');
    return !!(token && user);
  }

  getCurrentUser(): any {
    const user = localStorage.getItem('user');
    if (user) {
      try {
        return JSON.parse(user);
      } catch (error) {
        console.error('Error parsing user data:', error);
        return null;
      }
    }
    return null;
  }
}
