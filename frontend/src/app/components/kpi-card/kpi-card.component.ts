import { Component, Input, OnInit } from '@angular/core';
import { AnimationService } from '../../services/animation.service';

export interface KPIData {
  title: string;
  value: string | number;
  change?: {
    value: number;
    type: 'increase' | 'decrease' | 'neutral';
  };
  icon?: string;
  color?: 'primary' | 'secondary' | 'accent' | 'success' | 'warning' | 'error';
  trend?: {
    data: number[];
    period: string;
  };
}

@Component({
  selector: 'app-kpi-card',
  templateUrl: './kpi-card.component.html',
  styleUrls: ['./kpi-card.component.scss']
})
export class KpiCardComponent implements OnInit {
  @Input() data!: KPIData;
  @Input() loading = false;
  @Input() clickable = false;

  constructor(private animationService: AnimationService) {}

  ngOnInit() {}

  getChangeIcon(type: string): string {
    switch (type) {
      case 'increase': return 'TrendingUp';
      case 'decrease': return 'TrendingDown';
      default: return 'Minus';
    }
  }

  getChangeColor(type: string): string {
    switch (type) {
      case 'increase': return 'text-green-600 dark:text-green-400';
      case 'decrease': return 'text-red-600 dark:text-red-400';
      default: return 'text-gray-500 dark:text-gray-400';
    }
  }

  getCardColor(): string {
    switch (this.data.color) {
      case 'primary': return 'border-primary-200 dark:border-primary-800 bg-primary-50 dark:bg-primary-900/20';
      case 'secondary': return 'border-secondary-200 dark:border-secondary-800 bg-secondary-50 dark:bg-secondary-900/20';
      case 'accent': return 'border-accent-200 dark:border-accent-800 bg-accent-50 dark:bg-accent-900/20';
      case 'success': return 'border-green-200 dark:border-green-800 bg-green-50 dark:bg-green-900/20';
      case 'warning': return 'border-yellow-200 dark:border-yellow-800 bg-yellow-50 dark:bg-yellow-900/20';
      case 'error': return 'border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-900/20';
      default: return 'border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800';
    }
  }

  getIconColor(): string {
    switch (this.data.color) {
      case 'primary': return 'text-primary-600 dark:text-primary-400';
      case 'secondary': return 'text-secondary-600 dark:text-secondary-400';
      case 'accent': return 'text-accent-600 dark:text-accent-400';
      case 'success': return 'text-green-600 dark:text-green-400';
      case 'warning': return 'text-yellow-600 dark:text-yellow-400';
      case 'error': return 'text-red-600 dark:text-red-400';
      default: return 'text-gray-600 dark:text-gray-400';
    }
  }

  getAnimationConfig(preset: string) {
    return this.animationService.getAnimationConfig(preset as any);
  }

  shouldAnimate() {
    return this.animationService.shouldAnimate();
  }

  getTrendPoints(data: number[]): string {
    if (!data || data.length === 0) return '';
    
    const max = Math.max(...data);
    const min = Math.min(...data);
    const range = max - min || 1;
    
    return data.map((value, index) => {
      const x = (index / (data.length - 1)) * 200;
      const y = 200 - ((value - min) / range) * 160;
      return `${x},${y}`;
    }).join(' ');
  }
}