import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ChartData } from '../../components/chart/chart.component';

@Component({
  selector: 'app-top-products-details',
  templateUrl: './top-products-details.component.html',
  styleUrls: ['./top-products-details.component.scss']
})
export class TopProductsDetailsComponent implements OnInit {
  loading = false;
  error: string | null = null;
  dateRange: string = '';

  topProductsData: ChartData | null = null;
  productsTable: Array<{ rank: number; product: string; units: number; revenue: number }>= [];

  constructor(
    private route: ActivatedRoute,
    private router: Router
  ) {}

  ngOnInit() {
    this.loadData();
  }

  public loadData() {
    this.loading = true;
    const queryDateRange = this.route.snapshot.queryParamMap.get('dateRange');
    this.dateRange = queryDateRange || '';

    setTimeout(() => {
      // Generate mock data
      const labels = ['Laptop', 'Mouse', 'Keyboard', 'Monitor', 'Headphones'];
      const sales = [320, 260, 220, 190, 150];

      this.topProductsData = {
        labels,
        datasets: [
          {
            label: 'Units Sold',
            data: sales,
            backgroundColor: '#3B82F6'
          }
        ]
      };

      this.productsTable = labels.map((name, idx) => ({
        rank: idx + 1,
        product: name,
        units: sales[idx],
        revenue: sales[idx] * [1200, 20, 30, 200, 80][idx]
      }));

      this.loading = false;
    }, 500);
  }
}


