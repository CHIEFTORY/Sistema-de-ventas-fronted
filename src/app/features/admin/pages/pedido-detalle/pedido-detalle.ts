import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import {ActivatedRoute, Router} from '@angular/router';
import { CommonModule } from '@angular/common';
import { PedidoService } from '../../../../core/services/pedido.service';
import { PedidoResponseDTO } from '../../../../core/models/pedido-response.model';

@Component({
  selector: 'app-pedido-detalle',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './pedido-detalle.html',
  styleUrls: ['./pedido-detalle.scss']
})
export class PedidoDetalle implements OnInit {

  pedido?: PedidoResponseDTO;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private pedidoService: PedidoService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));

    this.pedidoService.getPedidoDetalle(id)
      .subscribe(res => {
        this.pedido = res;
        this.cdr.detectChanges();
      });
  }

  volver() {
    this.router.navigate(['/admin/pedidos']);
  }
  marcarComoEnviado() {
    if (!this.pedido?.id) return;

    const confirmado = confirm('¿Seguro que deseas marcar este pedido como ENVIADO?');

    if (!confirmado) return;

    this.pedidoService.enviarPedido(this.pedido.id)
      .subscribe(res => {
        this.pedido = res;
        this.cdr.detectChanges();
      });
  }

  marcarComoEntregado() {
    if (!this.pedido?.id) return;

    const confirmado = confirm('¿Seguro que deseas marcar este pedido como ENTREGADO?');

    if (!confirmado) return;

    this.pedidoService.marcarComoEntregado(this.pedido.id)
      .subscribe(res => {
        this.pedido = res;
        this.cdr.detectChanges();
      });
  }


}
