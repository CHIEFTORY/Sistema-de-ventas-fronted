import {ChangeDetectorRef, Component, OnDestroy, OnInit} from '@angular/core';
import {ActivatedRoute, Router} from '@angular/router';
import {PedidoService} from '../../core/services/pedido.service';
import {NgIf} from '@angular/common';
import {interval, Subscription, switchMap} from 'rxjs';

@Component({
  selector: 'app-pago-exitoso',
  imports: [
    NgIf
  ],
  templateUrl: './pago-exitoso.html',
  styleUrl: './pago-exitoso.scss',
})
export class PagoExitosoComponent implements OnInit, OnDestroy {

  pedido: any;
  estadoVisual: 'PENDIENTE' | 'COMPLETADO' | 'FALLIDO' = 'PENDIENTE';
  loading = true;

  private pollingSub?: Subscription;
  private pedidoId!: number;

  constructor(
    private route: ActivatedRoute,
    private pedidoService: PedidoService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {

    const id = this.route.snapshot.paramMap.get('id');

    if (!id) {
      this.router.navigate(['/mis-pedidos']);
      return;
    }

    this.pedidoId = +id;

    // 🔥 PRIMERA CARGA INMEDIATA
    this.verificarEstado();

    // 🔁 POLLING
    this.iniciarPolling();
  }

  verificarEstado(): void {

    this.pedidoService.getPedidoDetalle(this.pedidoId)
      .subscribe({
        next: (pedido) => {

          this.pedido = pedido;
          console.log('Estado backend:', pedido.estado);
          this.actualizarEstado(pedido.estado);

          this.loading = false;
          this.cdr.detectChanges();
        },
        error: () => {

          this.estadoVisual = 'FALLIDO';
          this.loading = false;
          this.cdr.detectChanges();
        }
      });
  }

  iniciarPolling(): void {

    this.pollingSub = interval(2000)
      .pipe(
        switchMap(() =>
          this.pedidoService.getPedidoDetalle(this.pedidoId)
        )
      )
      .subscribe({
        next: (pedido) => {

          this.pedido = pedido;

          this.actualizarEstado(pedido.estado);

          if (pedido.estado === 'PAGADO' ||
            pedido.estado === 'CANCELADO') {

            this.detenerPolling();
          }

          this.cdr.detectChanges();
        },
        error: () => {
          this.detenerPolling();
        }
      });
  }

  actualizarEstado(estado: string): void {

    const estadoNormalizado = estado?.toUpperCase();

    if (estadoNormalizado === 'PAGADO') {
      this.estadoVisual = 'COMPLETADO';
    }
    else if (estadoNormalizado === 'CANCELADO') {
      this.estadoVisual = 'FALLIDO';
    }
    else {
      this.estadoVisual = 'PENDIENTE';
    }
  }

  detenerPolling(): void {
    this.pollingSub?.unsubscribe();
  }

  ngOnDestroy(): void {
    this.detenerPolling();
  }

  volverHome(): void {
    this.router.navigate(['/home']);
  }

  verPedidos(): void {
    this.router.navigate(['/mis-pedidos']);
  }
}

