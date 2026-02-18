import {Injectable} from '@angular/core';
import {HttpClient} from '@angular/common/http';
import {DashboardComponent} from '../../features/admin/dashboard/dashboard';
import {Observable} from 'rxjs';
import {DashboardAdminDto} from '../models/dashboard-admin.model';
import {TopProductoDto} from '../models/TopProductoDto';
import {VentaMensualDto} from '../models/VentaMensualDto';
import {Page} from '../models/page.model';
import {UsuarioAdmin} from '../models/usuario-admin.model';


@Injectable({ providedIn: 'root' })
export class AdminService {

  private apiUrl = 'http://localhost:8080/admin';

  constructor(private http: HttpClient) {}

  getDashboard(): Observable<DashboardAdminDto> {
    return this.http.get<DashboardAdminDto>(`${this.apiUrl}/dashboard`);
  }

  getTopProductos(): Observable<TopProductoDto[]> {
    return this.http.get<TopProductoDto[]>(`${this.apiUrl}/top-productos`);
  }

  getVentasMensuales() {
    return this.http.get<VentaMensualDto[]>(
      `${this.apiUrl}/ventas-mensuales`
    );
  }


  crearUsuario(data: any) {
    return this.http.post(`${this.apiUrl}/usuarios`, data);
  }

  listarUsuarios(params: any): Observable<Page<UsuarioAdmin>> {
    return this.http.get<Page<UsuarioAdmin>>(
      `${this.apiUrl}/usuarios`,
      { params }
    );
  }

  cambiarEstado(id: number, activo: boolean) {
    return this.http.put(
      `${this.apiUrl}/usuarios/${id}/estado`,
      {},
      { params: { activo } }
    );
  }

  obtenerRoles() {
    return this.http.get<string[]>(`${this.apiUrl}/roles`);
  }

  cambiarRol(id: number, rol: string) {
    return this.http.put(
      `${this.apiUrl}/usuarios/${id}/rol`,
      null,
      { params: { rol } }
    );
  }

}

