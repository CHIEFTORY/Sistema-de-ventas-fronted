import {ChangeDetectorRef, Component, OnInit} from '@angular/core';
import {PedidoService} from '../../core/services/pedido.service';
import {Router} from '@angular/router';
import {DatePipe, NgClass, NgForOf, NgIf} from '@angular/common';

@Component({
  selector: 'app-mis-pedidos',
  imports: [
    NgClass,
    DatePipe,
    NgForOf,
    NgIf
  ],
  templateUrl: './mis-pedidos.html',
  styleUrl: './mis-pedidos.scss',
})
export class MisPedidosComponent implements OnInit {

  pedidos: any[] = [];
  loading = true;

  constructor(
    private pedidoService: PedidoService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {

    this.pedidoService.listarMisPedidos()
      .subscribe({
        next: (data) => {
          this.pedidos = data;
          this.loading = false;
          this.cdr.detectChanges();
        },
        error: (err) => {
          console.error('Error cargando pedidos', err);
          this.loading = false;

        }
      });
  }

  verDetalle(id: number) {
    this.router.navigate(['/pedido', id]);
  }

  volverHome(): void {
    this.router.navigate(['/']);
  }

  reintentarPago(pedidoId: number) {
    this.router.navigate(['/pago', pedidoId]);
  }

}
