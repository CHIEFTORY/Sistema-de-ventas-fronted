export interface UsuarioAdmin {
  id: number;
  nombre: string;
  email: string;
  telefono: string;
  activo: boolean;
  fechaCreacion: string;
  roles: string[];
}
