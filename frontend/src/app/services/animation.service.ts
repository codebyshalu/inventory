import { Injectable } from '@angular/core';
import { ThemeService } from './theme.service';

export interface AnimationConfig {
  duration: number;
  easing: string;
  delay?: number;
}

export interface FramerMotionVariants {
  initial: any;
  animate: any;
  exit: any;
  transition?: any;
}

@Injectable({
  providedIn: 'root'
})
export class AnimationService {
  constructor(private themeService: ThemeService) {}

  // Animation presets
  public readonly presets = {
    // Fade animations
    fadeIn: {
      initial: { opacity: 0 },
      animate: { opacity: 1 },
      exit: { opacity: 0 },
      transition: { duration: 0.2, ease: 'easeOut' }
    },
    
    fadeInUp: {
      initial: { opacity: 0, y: 20 },
      animate: { opacity: 1, y: 0 },
      exit: { opacity: 0, y: -20 },
      transition: { duration: 0.25, ease: 'easeOut' }
    },
    
    fadeInDown: {
      initial: { opacity: 0, y: -20 },
      animate: { opacity: 1, y: 0 },
      exit: { opacity: 0, y: 20 },
      transition: { duration: 0.25, ease: 'easeOut' }
    },
    
    fadeInLeft: {
      initial: { opacity: 0, x: -20 },
      animate: { opacity: 1, x: 0 },
      exit: { opacity: 0, x: 20 },
      transition: { duration: 0.25, ease: 'easeOut' }
    },
    
    fadeInRight: {
      initial: { opacity: 0, x: 20 },
      animate: { opacity: 1, x: 0 },
      exit: { opacity: 0, x: -20 },
      transition: { duration: 0.25, ease: 'easeOut' }
    },

    // Scale animations
    scaleIn: {
      initial: { opacity: 0, scale: 0.98 },
      animate: { opacity: 1, scale: 1 },
      exit: { opacity: 0, scale: 0.98 },
      transition: { duration: 0.18, ease: [0.2, 0.9, 0.3, 1] }
    },
    
    scaleInBounce: {
      initial: { opacity: 0, scale: 0.8 },
      animate: { opacity: 1, scale: 1 },
      exit: { opacity: 0, scale: 0.8 },
      transition: { 
        duration: 0.3, 
        ease: [0.2, 0.9, 0.3, 1],
        type: 'spring',
        stiffness: 200,
        damping: 20
      }
    },

    // Slide animations
    slideInLeft: {
      initial: { x: '-100%' },
      animate: { x: 0 },
      exit: { x: '-100%' },
      transition: { duration: 0.25, ease: [0.2, 0.9, 0.3, 1] }
    },
    
    slideInRight: {
      initial: { x: '100%' },
      animate: { x: 0 },
      exit: { x: '100%' },
      transition: { duration: 0.25, ease: [0.2, 0.9, 0.3, 1] }
    },
    
    slideInUp: {
      initial: { y: '100%' },
      animate: { y: 0 },
      exit: { y: '100%' },
      transition: { duration: 0.25, ease: [0.2, 0.9, 0.3, 1] }
    },
    
    slideInDown: {
      initial: { y: '-100%' },
      animate: { y: 0 },
      exit: { y: '-100%' },
      transition: { duration: 0.25, ease: [0.2, 0.9, 0.3, 1] }
    },

    // Hover animations
    hoverLift: {
      whileHover: { 
        y: -2,
        transition: { duration: 0.12, ease: 'easeOut' }
      },
      whileTap: { 
        scale: 0.98,
        transition: { duration: 0.06, ease: 'easeOut' }
      }
    },
    
    hoverLiftStrong: {
      whileHover: { 
        y: -4,
        transition: { duration: 0.12, ease: 'easeOut' }
      },
      whileTap: { 
        scale: 0.98,
        transition: { duration: 0.06, ease: 'easeOut' }
      }
    },

    // Button animations
    buttonPress: {
      whileTap: { 
        scale: 0.98,
        transition: { duration: 0.06, ease: 'easeOut' }
      }
    },
    
    buttonRipple: {
      whileTap: { 
        scale: 0.95,
        transition: { duration: 0.1, ease: 'easeOut' }
      }
    },

    // Modal animations
    modalBackdrop: {
      initial: { opacity: 0 },
      animate: { opacity: 1 },
      exit: { opacity: 0 },
      transition: { duration: 0.12, ease: 'easeOut' }
    },
    
    modalContent: {
      initial: { opacity: 0, scale: 0.98, y: 20 },
      animate: { opacity: 1, scale: 1, y: 0 },
      exit: { opacity: 0, scale: 0.98, y: 20 },
      transition: { duration: 0.18, ease: [0.2, 0.9, 0.3, 1] }
    },

    // Toast animations
    toastSlideIn: {
      initial: { opacity: 0, x: 300, scale: 0.95 },
      animate: { opacity: 1, x: 0, scale: 1 },
      exit: { opacity: 0, x: 300, scale: 0.95 },
      transition: { duration: 0.2, ease: [0.2, 0.9, 0.3, 1] }
    },

    // Table animations
    tableRowHover: {
      whileHover: { 
        backgroundColor: 'rgba(59, 130, 246, 0.05)',
        transition: { duration: 0.12, ease: 'easeOut' }
      }
    },

    // Skeleton animations
    skeletonShimmer: {
      animate: {
        x: ['-100%', '100%'],
        transition: {
          duration: 2,
          repeat: Infinity,
          ease: 'linear'
        }
      }
    },

    // Chart animations
    chartData: {
      initial: { opacity: 0, scale: 0.8 },
      animate: { opacity: 1, scale: 1 },
      transition: { duration: 0.3, ease: 'easeOut' }
    },

    // Stagger animations
    staggerContainer: {
      animate: {
        transition: {
          staggerChildren: 0.1
        }
      }
    },
    
    staggerItem: {
      initial: { opacity: 0, y: 20 },
      animate: { opacity: 1, y: 0 },
      transition: { duration: 0.2, ease: 'easeOut' }
    }
  };

  // Get animation config with reduced motion support
  public getAnimationConfig(preset: keyof typeof this.presets): any {
    const animation = this.presets[preset];
    
    if (this.themeService.isReducedMotion()) {
      // Return minimal animation for reduced motion
      return {
        initial: { opacity: 0 },
        animate: { opacity: 1 },
        exit: { opacity: 0 },
        transition: { duration: 0.01 }
      };
    }
    
    return animation;
  }

  // Create custom animation config
  public createAnimation(
    type: 'fade' | 'scale' | 'slide' | 'bounce',
    direction?: 'up' | 'down' | 'left' | 'right',
    duration: number = 0.2,
    easing: string = 'easeOut'
  ): FramerMotionVariants {
    const baseConfig = {
      transition: { 
        duration: this.themeService.isReducedMotion() ? 0.01 : duration, 
        ease: easing 
      }
    };

    switch (type) {
      case 'fade':
        return {
          initial: { opacity: 0 },
          animate: { opacity: 1 },
          exit: { opacity: 0 },
          ...baseConfig
        };
      
      case 'scale':
        return {
          initial: { opacity: 0, scale: 0.98 },
          animate: { opacity: 1, scale: 1 },
          exit: { opacity: 0, scale: 0.98 },
          ...baseConfig
        };
      
      case 'slide':
        const slideConfig = {
          up: { y: '100%' },
          down: { y: '-100%' },
          left: { x: '100%' },
          right: { x: '-100%' }
        };
        return {
          initial: slideConfig[direction || 'up'],
          animate: { x: 0, y: 0 },
          exit: slideConfig[direction || 'up'],
          ...baseConfig
        };
      
      case 'bounce':
        return {
          initial: { opacity: 0, scale: 0.8 },
          animate: { opacity: 1, scale: 1 },
          exit: { opacity: 0, scale: 0.8 },
          transition: {
            duration: this.themeService.isReducedMotion() ? 0.01 : 0.3,
            ease: [0.2, 0.9, 0.3, 1],
            type: 'spring',
            stiffness: 200,
            damping: 20
          }
        };
      
      default:
        return this.presets.fadeIn;
    }
  }

  // Get transition config
  public getTransition(duration: 'fast' | 'normal' | 'slow' | 'slower' = 'normal'): any {
    return {
      duration: this.themeService.getAnimationDuration(duration),
      ease: this.themeService.getAnimationEasing('smooth')
    };
  }

  // Check if animations should be disabled
  public shouldAnimate(): boolean {
    return !this.themeService.isReducedMotion();
  }
}
