import {ChangeDetectorRef, Component, OnInit} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { PedidoAdmin } from '../../../../core/models/pedido-admin.model';
import { PedidoService } from '../../../../core/services/pedido.service';
import {RouterLink} from '@angular/router';

@Component({
  selector: 'app-pedidos',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './pedidos.html',
  styleUrls: ['./pedidos.scss'],
})
export class Pedidos implements OnInit {

  pedidos: PedidoAdmin[] = [];

  totalPages = 0;
  currentPage = 0;
  pageSize = 20;

  estadoFiltro = '';
  searchFiltro = '';

  constructor(private pedidoService: PedidoService,private cdr: ChangeDetectorRef) {}

  ngOnInit(): void {
    this.cargarPedidos();

  }

  cargarPedidos() {
    this.pedidoService
      .getPedidos(this.currentPage, this.pageSize, this.estadoFiltro, this.searchFiltro)
      .subscribe(res => {

        console.log('RESPUESTA BACKEND:', res);

        this.pedidos = [...res.content]; // nueva referencia
        this.totalPages = res.totalPages;

        // 🔥 Forzar render
        this.cdr.detectChanges();

      });
  }



  filtrar() {
    this.currentPage = 0;
    this.cargarPedidos();
  }

  cambiarPagina(page: number) {
    this.currentPage = page;
    this.cargarPedidos();
  }
}
