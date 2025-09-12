import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

export type Theme = 'light' | 'dark';

export interface ThemeTokens {
  colors: {
    primary: string;
    secondary: string;
    accent: string;
    background: string;
    card: string;
    text: string;
    textMuted: string;
    border: string;
    hover: string;
  };
  spacing: {
    xs: string;
    sm: string;
    md: string;
    lg: string;
    xl: string;
    '2xl': string;
  };
  borderRadius: {
    sm: string;
    md: string;
    lg: string;
    xl: string;
  };
  shadows: {
    soft: string;
    medium: string;
    strong: string;
    glow: string;
  };
  animations: {
    duration: {
      fast: string;
      normal: string;
      slow: string;
      slower: string;
    };
    easing: {
      bounce: string;
      smooth: string;
    };
  };
}

@Injectable({
  providedIn: 'root'
})
export class ThemeService {
  private themeSubject = new BehaviorSubject<Theme>('light');
  public theme$ = this.themeSubject.asObservable();

  private readonly THEME_KEY = 'inventory-theme';
  private readonly REDUCED_MOTION_KEY = 'inventory-reduced-motion';

  // Theme tokens
  private readonly lightTokens: ThemeTokens = {
    colors: {
      primary: '#2563eb',
      secondary: '#10b981',
      accent: '#f59e0b',
      background: '#f9fafb',
      card: '#ffffff',
      text: '#111827',
      textMuted: '#6b7280',
      border: '#e5e7eb',
      hover: '#f3f4f6'
    },
    spacing: {
      xs: '0.25rem',
      sm: '0.5rem',
      md: '1rem',
      lg: '1.5rem',
      xl: '2rem',
      '2xl': '3rem'
    },
    borderRadius: {
      sm: '0.375rem',
      md: '0.5rem',
      lg: '0.75rem',
      xl: '1rem'
    },
    shadows: {
      soft: '0 2px 8px rgba(0, 0, 0, 0.04)',
      medium: '0 4px 16px rgba(0, 0, 0, 0.08)',
      strong: '0 8px 32px rgba(0, 0, 0, 0.12)',
      glow: '0 0 0 3px rgba(59, 130, 246, 0.1)'
    },
    animations: {
      duration: {
        fast: '120ms',
        normal: '180ms',
        slow: '240ms',
        slower: '300ms'
      },
      easing: {
        bounce: 'cubic-bezier(0.2, 0.9, 0.3, 1)',
        smooth: 'cubic-bezier(0.4, 0, 0.2, 1)'
      }
    }
  };

  private readonly darkTokens: ThemeTokens = {
    colors: {
      primary: '#3b82f6',
      secondary: '#34d399',
      accent: '#fbbf24',
      background: '#111827',
      card: '#1f2937',
      text: '#f9fafb',
      textMuted: '#9ca3af',
      border: '#374151',
      hover: '#1f2937'
    },
    spacing: {
      xs: '0.25rem',
      sm: '0.5rem',
      md: '1rem',
      lg: '1.5rem',
      xl: '2rem',
      '2xl': '3rem'
    },
    borderRadius: {
      sm: '0.375rem',
      md: '0.5rem',
      lg: '0.75rem',
      xl: '1rem'
    },
    shadows: {
      soft: '0 2px 8px rgba(0, 0, 0, 0.2)',
      medium: '0 4px 16px rgba(0, 0, 0, 0.3)',
      strong: '0 8px 32px rgba(0, 0, 0, 0.4)',
      glow: '0 0 0 3px rgba(59, 130, 246, 0.2)'
    },
    animations: {
      duration: {
        fast: '120ms',
        normal: '180ms',
        slow: '240ms',
        slower: '300ms'
      },
      easing: {
        bounce: 'cubic-bezier(0.2, 0.9, 0.3, 1)',
        smooth: 'cubic-bezier(0.4, 0, 0.2, 1)'
      }
    }
  };

  constructor() {
    this.initializeTheme();
    this.setupReducedMotion();
  }

  private initializeTheme(): void {
    const savedTheme = localStorage.getItem(this.THEME_KEY) as Theme;
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const theme = savedTheme || (prefersDark ? 'dark' : 'light');
    
    this.setTheme(theme);
  }

  private setupReducedMotion(): void {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const savedReducedMotion = localStorage.getItem(this.REDUCED_MOTION_KEY);
    
    if (prefersReducedMotion || savedReducedMotion === 'true') {
      document.documentElement.style.setProperty('--reduced-motion', '1');
    } else {
      document.documentElement.style.setProperty('--reduced-motion', '0');
    }
  }

  public getCurrentTheme(): Theme {
    return this.themeSubject.value;
  }

  public getThemeTokens(): ThemeTokens {
    return this.getCurrentTheme() === 'dark' ? this.darkTokens : this.lightTokens;
  }

  public setTheme(theme: Theme): void {
    this.themeSubject.next(theme);
    localStorage.setItem(this.THEME_KEY, theme);
    
    // Apply theme to document
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }

  public toggleTheme(): void {
    const newTheme = this.getCurrentTheme() === 'light' ? 'dark' : 'light';
    this.setTheme(newTheme);
  }

  public isDarkMode(): boolean {
    return this.getCurrentTheme() === 'dark';
  }

  public isReducedMotion(): boolean {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
           localStorage.getItem(this.REDUCED_MOTION_KEY) === 'true';
  }

  public setReducedMotion(enabled: boolean): void {
    localStorage.setItem(this.REDUCED_MOTION_KEY, enabled.toString());
    document.documentElement.style.setProperty('--reduced-motion', enabled ? '1' : '0');
  }

  public getAnimationDuration(type: 'fast' | 'normal' | 'slow' | 'slower'): string {
    if (this.isReducedMotion()) {
      return '0ms';
    }
    return this.getThemeTokens().animations.duration[type];
  }

  public getAnimationEasing(type: 'bounce' | 'smooth'): string {
    return this.getThemeTokens().animations.easing[type];
  }
}
