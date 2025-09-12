import { Component, Input, OnInit, OnChanges, SimpleChanges, ElementRef, ViewChild } from '@angular/core';

export interface ChartData {
  labels: string[];
  datasets: {
    label: string;
    data: number[];
    borderColor?: string;
    backgroundColor?: string | string[];
    fill?: boolean;
  }[];
}

export interface ChartOptions {
  responsive?: boolean;
  maintainAspectRatio?: boolean;
  scales?: {
    x?: {
      display?: boolean;
      grid?: {
        display?: boolean;
      };
    };
    y?: {
      display?: boolean;
      grid?: {
        display?: boolean;
      };
    };
  };
  plugins?: {
    legend?: {
      display?: boolean;
    };
    tooltip?: {
      enabled?: boolean;
    };
  };
}

@Component({
  selector: 'app-chart',
  templateUrl: './chart.component.html',
  styleUrls: ['./chart.component.scss']
})
export class ChartComponent implements OnInit, OnChanges {
  @Input() data: ChartData | null = null;
  @Input() type: 'line' | 'bar' | 'pie' | 'doughnut' = 'line';
  @Input() options: ChartOptions = {};
  @Input() height: string = '300px';
  @Input() width: string = '100%';
  @Input() isLoading: boolean = false;

  @ViewChild('chartCanvas', { static: true }) chartCanvas!: ElementRef<HTMLCanvasElement>;

  private ctx: CanvasRenderingContext2D | null = null;
  private animationId: number | null = null;

  ngOnInit() {
    // Wait for the next tick to ensure the canvas is ready
    setTimeout(() => {
      this.initializeChart();
    }, 0);
    
    // Add window resize listener
    window.addEventListener('resize', () => {
      if (this.data && this.data.datasets.length > 0) {
        setTimeout(() => {
          this.redrawChart();
        }, 100);
      }
    });
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes['data']) {
      // Wait for the next tick to ensure proper rendering
      setTimeout(() => {
        if (this.data && this.data.datasets.length > 0) {
          this.redrawChart();
        }
      }, 0);
    }
  }

  private initializeChart() {
    if (this.chartCanvas && this.chartCanvas.nativeElement) {
      this.ctx = this.chartCanvas.nativeElement.getContext('2d');
      if (this.data && this.data.datasets.length > 0) {
        this.redrawChart();
      }
    }
  }

  private redrawChart() {
    if (!this.ctx || !this.data || !this.chartCanvas) return;

    // Ensure canvas has proper dimensions
    this.resizeCanvas();
    this.clearChart();
    this.drawChart();
  }

  private resizeCanvas() {
    if (!this.chartCanvas) return;
    
    const canvas = this.chartCanvas.nativeElement;
    const container = canvas.parentElement;
    
    if (container) {
      const rect = container.getBoundingClientRect();
      const labelSpace = 50; // Reserve space for labels
      const availableHeight = Math.max(rect.height - labelSpace, 200); // Minimum height
      
      canvas.width = rect.width * 2; // High DPI support
      canvas.height = availableHeight * 2; // High DPI support with label space
      canvas.style.width = rect.width + 'px';
      canvas.style.height = availableHeight + 'px';
      
      // Reset the context scale
      if (this.ctx) {
        this.ctx.scale(2, 2);
      }
    }
  }

  private clearChart() {
    if (!this.ctx) return;
    
    const canvas = this.chartCanvas.nativeElement;
    this.ctx.clearRect(0, 0, canvas.width, canvas.height);
  }

  private drawChart() {
    if (!this.ctx || !this.data) return;

    const canvas = this.chartCanvas.nativeElement;
    const { width, height } = canvas;
    const padding = 40;
    const labelPadding = 30; // Extra space for labels
    const chartWidth = width - (padding * 2);
    const chartHeight = height - (padding * 2) - labelPadding; // Reserve space for labels

    // Set canvas size
    canvas.width = canvas.offsetWidth * 2;
    canvas.height = canvas.offsetHeight * 2;
    this.ctx.scale(2, 2);

    // Draw background
    this.ctx.fillStyle = 'transparent';
    this.ctx.fillRect(0, 0, width, height);

    // Draw grid lines
    this.drawGridLines(chartWidth, chartHeight, padding);

    // Draw chart based on type
    switch (this.type) {
      case 'line':
        this.drawLineChart(chartWidth, chartHeight, padding);
        break;
      case 'bar':
        this.drawBarChart(chartWidth, chartHeight, padding);
        break;
      case 'pie':
      case 'doughnut':
        this.drawPieChart(chartWidth, chartHeight, padding);
        break;
    }

    // Draw labels
    this.drawLabels(chartWidth, chartHeight, padding, labelPadding);
  }

  private drawGridLines(chartWidth: number, chartHeight: number, padding: number) {
    if (!this.ctx) return;

    this.ctx.strokeStyle = '#e5e7eb';
    this.ctx.lineWidth = 1;
    this.ctx.setLineDash([2, 2]);

    // Vertical grid lines
    for (let i = 0; i <= 10; i++) {
      const x = padding + (chartWidth / 10) * i;
      this.ctx.beginPath();
      this.ctx.moveTo(x, padding);
      this.ctx.lineTo(x, padding + chartHeight);
      this.ctx.stroke();
    }

    // Horizontal grid lines
    for (let i = 0; i <= 5; i++) {
      const y = padding + (chartHeight / 5) * i;
      this.ctx.beginPath();
      this.ctx.moveTo(padding, y);
      this.ctx.lineTo(padding + chartWidth, y);
      this.ctx.stroke();
    }

    this.ctx.setLineDash([]);
  }

  private drawLineChart(chartWidth: number, chartHeight: number, padding: number) {
    if (!this.ctx || !this.data) return;

    const datasets = this.data.datasets;
    const labels = this.data.labels;

    datasets.forEach((dataset, datasetIndex) => {
      const maxValue = Math.max(...dataset.data);
      const minValue = Math.min(...dataset.data);
      const valueRange = maxValue - minValue || 1;

      this.ctx!.strokeStyle = dataset.borderColor || this.getDefaultColor(datasetIndex);
      this.ctx!.lineWidth = 2;
      this.ctx!.setLineDash([]);

      // Draw line
      this.ctx!.beginPath();
      dataset.data.forEach((value, index) => {
        const x = padding + (chartWidth / (labels.length - 1)) * index;
        const y = padding + chartHeight - ((value - minValue) / valueRange) * chartHeight;
        
        if (index === 0) {
          this.ctx!.moveTo(x, y);
        } else {
          this.ctx!.lineTo(x, y);
        }
      });
      this.ctx!.stroke();

      // Draw points
      this.ctx!.fillStyle = dataset.borderColor || this.getDefaultColor(datasetIndex);
      dataset.data.forEach((value, index) => {
        const x = padding + (chartWidth / (labels.length - 1)) * index;
        const y = padding + chartHeight - ((value - minValue) / valueRange) * chartHeight;
        
        this.ctx!.beginPath();
        this.ctx!.arc(x, y, 4, 0, 2 * Math.PI);
        this.ctx!.fill();
      });
    });
  }

  private drawBarChart(chartWidth: number, chartHeight: number, padding: number) {
    if (!this.ctx || !this.data) return;

    const datasets = this.data.datasets;
    const labels = this.data.labels;
    const maxValue = Math.max(...datasets[0]?.data || [0]);
    const barWidth = chartWidth / labels.length * 0.6;

    datasets.forEach((dataset, datasetIndex) => {
      dataset.data.forEach((value, index) => {
        // Use dataset colors if available, otherwise use default colors
        const color = Array.isArray(dataset.backgroundColor) 
          ? dataset.backgroundColor[index] 
          : (dataset.backgroundColor || this.getDefaultColor(datasetIndex));
        
        this.ctx!.fillStyle = color;
        
        const x = padding + (chartWidth / labels.length) * index + (chartWidth / labels.length - barWidth) / 2;
        const barHeight = (value / maxValue) * chartHeight;
        const y = padding + chartHeight - barHeight;
        
        this.ctx!.fillRect(x, y, barWidth, barHeight);
      });
    });
  }

  private drawPieChart(chartWidth: number, chartHeight: number, padding: number) {
    if (!this.ctx || !this.data) return;

    const dataset = this.data.datasets[0];
    if (!dataset) return;

    // Calculate optimal center and radius for pie chart
    const availableWidth = chartWidth - (padding * 2);
    const availableHeight = chartHeight - (padding * 2);
    const centerX = padding + availableWidth / 2;
    const centerY = padding + availableHeight / 2;
    
    // Use 80% of the smaller dimension for radius, with minimum of 60px
    const maxRadius = Math.min(availableWidth, availableHeight) * 0.4;
    const radius = Math.max(maxRadius, 60);
    
    const total = dataset.data.reduce((sum, value) => sum + value, 0);
    if (total === 0) return; // Don't draw if no data
    
    let currentAngle = -Math.PI / 2;

    // Draw pie slices with improved styling
    dataset.data.forEach((value, index) => {
      const sliceAngle = (value / total) * 2 * Math.PI;
      
      // Use dataset colors if available, otherwise use default colors
      const color = Array.isArray(dataset.backgroundColor) 
        ? dataset.backgroundColor[index] 
        : (dataset.backgroundColor || this.getDefaultColor(index));
      
      // Create gradient for better visual appeal
      const gradient = this.ctx!.createRadialGradient(centerX, centerY, 0, centerX, centerY, radius);
      gradient.addColorStop(0, this.lightenColor(color, 20));
      gradient.addColorStop(1, color);
      
      this.ctx!.fillStyle = gradient;
      this.ctx!.strokeStyle = '#ffffff';
      this.ctx!.lineWidth = 2;
      this.ctx!.shadowColor = 'rgba(0, 0, 0, 0.1)';
      this.ctx!.shadowBlur = 4;
      this.ctx!.shadowOffsetX = 2;
      this.ctx!.shadowOffsetY = 2;
      
      this.ctx!.beginPath();
      this.ctx!.moveTo(centerX, centerY);
      this.ctx!.arc(centerX, centerY, radius, currentAngle, currentAngle + sliceAngle);
      this.ctx!.closePath();
      this.ctx!.fill();
      this.ctx!.stroke();

      // Reset shadow
      this.ctx!.shadowColor = 'transparent';
      this.ctx!.shadowBlur = 0;
      this.ctx!.shadowOffsetX = 0;
      this.ctx!.shadowOffsetY = 0;

      currentAngle += sliceAngle;
    });

    // Draw labels and percentages
    this.drawPieLabels(centerX, centerY, radius, dataset.data, total);
  }

  private drawPieLabels(centerX: number, centerY: number, radius: number, data: number[], total: number) {
    if (!this.ctx || !this.data) return;

    this.ctx.fillStyle = '#374151';
    this.ctx.font = 'bold 12px Inter, sans-serif';
    this.ctx.textAlign = 'center';

    let currentAngle = -Math.PI / 2;

    data.forEach((value, index) => {
      const sliceAngle = (value / total) * 2 * Math.PI;
      const midAngle = currentAngle + sliceAngle / 2;
      const percentage = ((value / total) * 100).toFixed(1);
      
      // Calculate label position (outside the pie slice)
      const labelRadius = radius + 35;
      const labelX = centerX + Math.cos(midAngle) * labelRadius;
      const labelY = centerY + Math.sin(midAngle) * labelRadius;
      
      // Only show labels for slices that are large enough (> 3%)
      if (value / total > 0.03) {
        // Add background for better readability
        this.ctx!.fillStyle = 'rgba(255, 255, 255, 0.9)';
        this.ctx!.fillRect(labelX - 20, labelY - 8, 40, 16);
        
        // Draw percentage text
        this.ctx!.fillStyle = '#374151';
        this.ctx!.fillText(`${percentage}%`, labelX, labelY + 4);
      }

      currentAngle += sliceAngle;
    });

    // Draw legend
    this.drawPieLegend(centerX, centerY, radius, data);
  }

  private drawPieLegend(centerX: number, centerY: number, radius: number, data: number[]) {
    if (!this.ctx || !this.data) return;

    // Position legend to the right of the pie chart, or below if not enough space
    const canvas = this.chartCanvas.nativeElement;
    const canvasWidth = canvas.width / 2; // Account for high DPI scaling
    const canvasHeight = canvas.height / 2;
    
    let legendX: number, legendY: number;
    const legendItemHeight = 20;
    const legendItemSpacing = 5;
    const legendWidth = 150;
    
    // Check if there's enough space to the right
    if (centerX + radius + 50 + legendWidth < canvasWidth) {
      legendX = centerX + radius + 50;
      legendY = centerY - radius;
    } else {
      // Position below the pie chart
      legendX = centerX - legendWidth / 2;
      legendY = centerY + radius + 30;
    }

    this.ctx.font = '12px Inter, sans-serif';
    this.ctx.textAlign = 'left';

    this.data!.labels.forEach((label, index) => {
      const itemY = legendY + index * (legendItemHeight + legendItemSpacing);
      
      // Use dataset colors if available, otherwise use default colors
      const dataset = this.data!.datasets[0];
      const color = Array.isArray(dataset.backgroundColor) 
        ? dataset.backgroundColor[index] 
        : (dataset.backgroundColor || this.getDefaultColor(index));
      
      // Draw color box with rounded corners
      this.ctx!.fillStyle = color;
      this.ctx!.fillRect(legendX, itemY - 8, 12, 12);
      
      // Draw label text
      this.ctx!.fillStyle = '#374151';
      this.ctx!.fillText(label, legendX + 18, itemY);
    });
  }

  private drawLabels(chartWidth: number, chartHeight: number, padding: number, labelPadding: number = 30) {
    if (!this.ctx || !this.data) return;

    // Skip label drawing for pie charts as they have their own labels
    if (this.type === 'pie') return;

    this.ctx.fillStyle = '#6b7280';
    this.ctx.font = '12px Inter, sans-serif';
    this.ctx.textAlign = 'center';

    // X-axis labels with proper positioning and rotation for better readability
    const labelStep = this.calculateLabelStep(this.data!.labels.length, chartWidth);
    
    this.data.labels.forEach((label, index) => {
      // Skip labels if there are too many to prevent overlap
      if (index % labelStep !== 0 && this.data!.labels.length > 15) {
        return;
      }
      
      const x = padding + (chartWidth / (this.data!.labels.length - 1)) * index;
      const y = padding + chartHeight + 25; // Position labels below the chart
      
      // Rotate labels if there are many to prevent overlap
      const shouldRotate = this.data!.labels.length > 8;
      
      if (shouldRotate) {
        this.ctx!.save();
        this.ctx!.translate(x, y);
        this.ctx!.rotate(-Math.PI / 4); // 45-degree rotation
        this.ctx!.textAlign = 'right';
        this.ctx!.fillText(label, 0, 0);
        this.ctx!.restore();
      } else {
        this.ctx!.fillText(label, x, y);
      }
    });

    // Y-axis labels
    const maxValue = Math.max(...this.data.datasets[0]?.data || [0]);
    for (let i = 0; i <= 5; i++) {
      const value = (maxValue / 5) * (5 - i);
      const y = padding + (chartHeight / 5) * i;
      this.ctx!.textAlign = 'right';
      this.ctx!.fillText(value.toFixed(0), padding - 10, y + 4);
    }
  }

  private calculateLabelStep(labelCount: number, chartWidth: number): number {
    // Calculate how many labels to skip to prevent overlap
    const minLabelSpacing = 60; // Minimum pixels between labels
    const maxLabels = Math.floor(chartWidth / minLabelSpacing);
    
    if (labelCount <= maxLabels) {
      return 1; // Show all labels
    }
    
    // Calculate step to show approximately maxLabels
    return Math.ceil(labelCount / maxLabels);
  }

  private lightenColor(color: string, percent: number): string {
    const num = parseInt(color.replace("#", ""), 16);
    const amt = Math.round(2.55 * percent);
    const R = (num >> 16) + amt;
    const G = (num >> 8 & 0x00FF) + amt;
    const B = (num & 0x0000FF) + amt;
    return "#" + (0x1000000 + (R < 255 ? R < 1 ? 0 : R : 255) * 0x10000 +
      (G < 255 ? G < 1 ? 0 : G : 255) * 0x100 +
      (B < 255 ? B < 1 ? 0 : B : 255)).toString(16).slice(1);
  }

  private getDefaultColor(index: number): string {
    const colors = [
      '#3b82f6', // blue
      '#ef4444', // red
      '#10b981', // green
      '#f59e0b', // yellow
      '#8b5cf6', // purple
      '#06b6d4', // cyan
      '#f97316', // orange
      '#84cc16'  // lime
    ];
    return colors[index % colors.length];
  }

  ngOnDestroy() {
    if (this.animationId) {
      cancelAnimationFrame(this.animationId);
    }
    
    // Remove window resize listener
    window.removeEventListener('resize', () => {
      if (this.data && this.data.datasets.length > 0) {
        setTimeout(() => {
          this.redrawChart();
        }, 100);
      }
    });
  }
}