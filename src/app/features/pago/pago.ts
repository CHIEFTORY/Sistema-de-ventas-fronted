import {ChangeDetectorRef, Component, OnInit} from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import {PedidoService} from '../../core/services/pedido.service';
import {PagoService} from '../../core/services/pago.service';
import {NgIf} from '@angular/common';
import {environment} from '../../environment/environment';
import {CartService} from '../../core/services/cart.service';


declare var Culqi: any;

@Component({
  selector: 'app-pago',
  standalone: true,
  templateUrl: './pago.html',
  imports: [
    NgIf
  ],
  styleUrls: ['./pago.scss']
})
export class PagoComponent implements OnInit {

  pedido: any;
  loading = false;
  estadoMensaje = '';
  pedidoId!: number;

  constructor(
    private route: ActivatedRoute,
    private pedidoService: PedidoService,
    private pagoService: PagoService,
    private router: Router,
    private cdr: ChangeDetectorRef,
    private cartService: CartService
  ) {}

  ngOnInit(): void {

    const id = this.route.snapshot.paramMap.get('id');
    if (!id) return;

    this.pedidoId = +id;

    this.cargarPedido();

    // 🔥 LISTENER CULQI
    (window as any).culqi = () => {

      if (Culqi.token && this.pedido) {

        Culqi.close();

        this.loading = true;
        this.estadoMensaje = 'Procesando pago...';
        this.cdr.detectChanges();

        this.pagoService.procesarPago({
          pedidoId: this.pedido.id,
          sourceId: Culqi.token.id
        }).subscribe({
          next: () => {

            this.cartService.clearCart();

            // 🚀 REDIRECCIÓN INMEDIATA
            this.router.navigate(['/pago-exitoso', this.pedido.id]);
          },
          error: (err) => {

            console.error('Error procesando pago', err);

            this.estadoMensaje = 'Error al procesar pago';
            this.loading = false;
            this.cdr.detectChanges();
          }
        });

      } else {

        console.error(Culqi.error);
        Culqi.close();
      }
    };
  }

  cargarPedido(): void {

    this.pedidoService.getPedidoDetalle(this.pedidoId)
      .subscribe({
        next: (p) => {
          this.pedido = p;
          this.cdr.detectChanges();
        },
        error: () => {
          console.error('Error cargando pedido');
          this.router.navigate(['/mis-pedidos']);
        }
      });
  }

  pagar(): void {

    if (!this.pedido) return;

    if (this.pedido.estado !== 'PENDIENTE') {
      return;
    }

    Culqi.publicKey = environment.culqiPublicKey;

    Culqi.settings({
      title: 'Mediatech',
      currency: 'PEN',
      amount: Number(this.pedido.total) * 100
    });

    Culqi.options({
      lang: 'es',
      paymentMethods: {
        tarjeta: true,
        yape: false,
        billetera: false,
        bancaMovil: false,
        agente: false,
        cuotealo: false
      }
    });

    Culqi.open();
  }

  volverAlCheckout(): void {

    if (!this.pedido) return;

    this.router.navigate(['/checkout'], {
      queryParams: { pedidoId: this.pedido.id }
    });
  }
}

