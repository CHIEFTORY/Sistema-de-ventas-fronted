import {ChangeDetectorRef, Component, OnInit} from '@angular/core';
import {PagoService} from '../../../../core/services/pago.service';
import {DatePipe, NgClass, NgForOf, NgIf} from '@angular/common';
import {FormsModule} from '@angular/forms';

@Component({
  selector: 'app-pagos',
  imports: [
    DatePipe,
    NgClass,
    NgForOf,
    FormsModule,
    NgIf
  ],
  templateUrl: './pagos.html',
  styleUrl: './pagos.scss',
})
export class PagosComponent implements OnInit {

  pagos: any[] = [];

  page: number = 0;
  size: number = 10;
  totalPages: number = 0;

  estadoFiltro: string = '';
  inicio: string = '';
  fin: string = '';
  detalleSeleccionado: any = null;
  mostrarModal: boolean = false;

  constructor(
    private pagoService: PagoService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadPagos();
  }

  loadPagos() {
    this.pagoService.getPagos(
      this.page,
      this.size,
      this.estadoFiltro || undefined,
      this.inicio || undefined,
      this.fin || undefined
    ).subscribe(response => {

      this.pagos = response.content;
      this.totalPages = response.totalPages;

      this.cdr.detectChanges();
    });
  }

  filtrar() {
    this.page = 0;
    this.loadPagos();
  }

  nextPage() {
    if (this.page < this.totalPages - 1) {
      this.page++;
      this.loadPagos();
    }
  }

  prevPage() {
    if (this.page > 0) {
      this.page--;
      this.loadPagos();
    }
  }

  reembolsar(pago: any) {

    if (pago.estado !== 'COMPLETADO') return;

    const confirmacion = confirm('¿Seguro que deseas reembolsar este pago?');
    if (!confirmacion) return;

    this.pagoService.reembolsar(pago.id).subscribe({

      next: () => {

        this.pagos = this.pagos.map(p =>
          p.id === pago.id
            ? { ...p, estado: 'REEMBOLSADO' }
            : p
        );

        this.cdr.detectChanges();
      },

      error: (err) => {
        console.error(err);
        alert('Error al reembolsar');
      }

    });
  }

  verDetalle(pago: any) {

    this.mostrarModal = true;

    this.pagoService.getDetallePago(pago.id)
      .subscribe({
        next: (detalle) => {

          this.detalleSeleccionado = detalle;

          // 🔥 FORZAMOS DETECCIÓN
          this.cdr.detectChanges();
        },
        error: () => {
          this.mostrarModal = false;
          this.cdr.detectChanges();
        }
      });
  }



  cerrarModal() {
    this.mostrarModal = false;
    this.detalleSeleccionado = null;
  }

}
