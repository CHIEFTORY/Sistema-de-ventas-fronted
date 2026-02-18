import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Page } from '../models/page.model';
import { PedidoAdmin } from '../models/pedido-admin.model';
import { Observable } from 'rxjs';
import {PedidoResponseDTO} from '../models/pedido-response.model';

@Injectable({
  providedIn: 'root'
})
export class PedidoService {

  private apiUrl = 'http://localhost:8080';

  constructor(private http: HttpClient) {}

  getPedidos(
    page: number,
    size: number,
    estado?: string,
    search?: string
  ): Observable<Page<PedidoAdmin>> {

    let params: any = { page, size };

    if (estado) params.estado = estado;
    if (search) params.search = search;

    return this.http.get<Page<PedidoAdmin>>(`${this.apiUrl}/pedidos`, { params }
    );
  }

  enviarPedido(id: number) {
    return this.http.put<PedidoResponseDTO>(
      `${this.apiUrl}/pedidos/${id}/enviar`,
      {}
    );


  }

  contarPendientes() {
    return this.http.get<{ cantidad: number }>('http://localhost:8080/pedidos/pendientes/count'
    );
  }


  getPedidoDetalle(id: number) {
    return this.http.get<PedidoResponseDTO>(
      `http://localhost:8080/pedidos/admin/${id}`
    );
  }
  marcarComoEntregado(id: number) {
    return this.http.put<PedidoResponseDTO>(
      `http://localhost:8080/pedidos/admin/${id}/entregar`,
      {}
    );
  }
  crearPedido(request: any): Observable<PedidoResponseDTO> {
    return this.http.post<PedidoResponseDTO>(`${this.apiUrl}/pedidos`, request);
  }
  calcularEnvio(departamento: string) {
    return this.http.get<{ costo: number }>(
      `${this.apiUrl}/pedidos/envio/calcular`,
      {
        params: { departamento }
      }
    );
  }

  listarMisPedidos() {
    return this.http.get<any[]>(
      'http://localhost:8080/pedidos/mis-pedidos'
    );
  }


}
