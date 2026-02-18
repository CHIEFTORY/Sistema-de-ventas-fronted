import {HttpClient} from '@angular/common/http';
import {Injectable} from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class PagoService {

  private apiUrl = 'http://localhost:8080/api/pagos/admin';

  constructor(private http: HttpClient) {}

  getPagos(
    page: number,
    size: number,
    estado?: string,
    inicio?: string,
    fin?: string
  ) {

    let params: any = {
      page,
      size
    };

    if (estado) params.estado = estado;
    if (inicio) params.inicio = inicio;
    if (fin) params.fin = fin;

    return this.http.get<any>(this.apiUrl, { params });
  }

  reembolsar(id: number) {
    return this.http.put(`${this.apiUrl}/${id}/reembolsar`, {});
  }

  getDetallePago(id: number) {
    return this.http.get<any>(`${this.apiUrl}/${id}`);
  }

  procesarPago(data: { pedidoId: number; sourceId: string }) {
    return this.http.post(
      'http://localhost:8080/api/pagos',
      data
    );
  }

}

