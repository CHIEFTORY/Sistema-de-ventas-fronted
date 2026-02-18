import {AfterViewInit, ChangeDetectorRef, Component, OnInit} from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import {AdminService} from '../../../core/services/admin.service';
import {DashboardAdminDto} from '../../../core/models/dashboard-admin.model';
import {TopProductoDto} from '../../../core/models/TopProductoDto';
import {VentaMensualDto} from '../../../core/models/VentaMensualDto';
import { Chart } from 'chart.js/auto';


@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule],  // 🔥 ESTO FALTABA
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.scss'
})
export class DashboardComponent implements OnInit, AfterViewInit{

  dashboardData!: DashboardAdminDto;
  topProductos: TopProductoDto[] = [];
  ventasMensuales: VentaMensualDto[] = [];
  chart: any;

  constructor(private adminService: AdminService,private cdr: ChangeDetectorRef
    ) {}

  ngOnInit() {

    this.adminService.getDashboard()
      .subscribe(data => {
        this.dashboardData = data;
        this.cdr.detectChanges();
      });

    this.adminService.getTopProductos()
      .subscribe(data => {
        this.topProductos = data;
        this.cdr.detectChanges();
      });

    this.adminService.getVentasMensuales()
      .subscribe(data => {
        this.ventasMensuales = data;

        setTimeout(() => {
          this.renderChart();
          this.cdr.detectChanges();
        }, 0);
      });
  }

  ngAfterViewInit() {
    setTimeout(() => {
      if (this.ventasMensuales.length > 0) {
        this.renderChart();
      }
    }, 100);
  }

  renderChart() {

    const meses = [
      'Ene','Feb','Mar','Abr','May','Jun',
      'Jul','Ago','Sep','Oct','Nov','Dic'
    ];

    // 👇 PRIMERO declaramos valores
    const valores: number[] = new Array(12).fill(0);

    this.ventasMensuales.forEach(v => {
      valores[v.mes - 1] = v.total;
    });

// 👇 AHORA sí podemos usarlo
    const maxValor = Math.max(...valores);

    let stepSize;

    if (maxValor <= 1000) {
      stepSize = 100;
    } else if (maxValor <= 10000) {
      stepSize = 1000;
    } else {
      stepSize = 5000;
    }

    // 🔥 destruir gráfico anterior si existe
    if (this.chart) {
      this.chart.destroy();
    }

    this.chart = new Chart('ventasChart', {
      type: 'bar',
      data: {
        labels: meses,
        datasets: [{
          label: 'Ventas Mensuales',
          data: valores,
          backgroundColor: '#6366f1',
          borderRadius: 8,
          barThickness: 40
        }]
      },
      options: {
        responsive: true,
        animation: {
          duration: 1200,
          easing: 'easeOutQuart'
        },
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              label: function(context: any) {
                return 'Ventas: S/. ' + context.parsed.y;
              }
            }
          }
        },
        scales: {
          y: {
            beginAtZero: true,
            ticks: {
              stepSize: stepSize,
              callback: function(value: any) {
                return 'S/. ' + value;
              }
            }
          }
        }
      }
    });

  }

}

