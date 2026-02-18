import {ChangeDetectorRef, Component, OnInit} from '@angular/core';
import {UsuarioAdmin} from '../../../../core/models/usuario-admin.model';
import {AdminService} from '../../../../core/services/admin.service';
import {Page} from '../../../../core/models/page.model';
import {DatePipe, NgClass, NgForOf, NgIf} from '@angular/common';
import {FormsModule} from '@angular/forms';

@Component({
  selector: 'app-usuarios',
  imports: [
    NgClass,
    NgForOf,
    NgIf,
    FormsModule,
    DatePipe
  ],
  templateUrl: './usuarios.html',
  styleUrl: './usuarios.scss',
})
export class UsuariosComponent implements OnInit {

  usuarios!: Page<UsuarioAdmin>;

  page = 0;
  size = 10;

  search: string | null = null;
  activo: boolean | null = null;

  loading = false;

  // 🔥 ROLES
  rolesDisponibles: string[] = [];
  mostrarModalRol = false;
  usuarioSeleccionado!: UsuarioAdmin;
  rolSeleccionado!: string;

  // 🔥 CREAR USUARIO
  mostrarModalCrear = false;

  nuevoUsuario: any = {
    nombre: '',
    email: '',
    password: '',
    telefono: '',
    rol: ''
  };

  constructor(
    private adminService: AdminService,
    private cd: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.cargarUsuarios();
    this.cargarRoles();
  }

  cargarRoles() {
    this.adminService.obtenerRoles()
      .subscribe((roles: string[]) => {
        this.rolesDisponibles = roles;
      });
  }

  cargarUsuarios() {

    this.loading = true;

    const params: any = {
      page: this.page,
      size: this.size
    };

    if (this.search?.trim()) {
      params.search = this.search;
    }

    if (this.activo !== null) {
      params.activo = this.activo;
    }

    this.adminService.listarUsuarios(params)
      .subscribe({
        next: res => {
          this.usuarios = res;
          this.loading = false;
          this.cd.detectChanges();
        },
        error: () => {
          this.loading = false;
          this.cd.detectChanges();
        }
      });

  }

  toggleEstado(usuario: UsuarioAdmin) {

    if (usuario.activo) {
      const confirmar = confirm(
        `¿Seguro que deseas desactivar a ${usuario.nombre}?`
      );
      if (!confirmar) return;
    }

    this.adminService
      .cambiarEstado(usuario.id, !usuario.activo)
      .subscribe(() => this.cargarUsuarios());
  }

  // 🔥 CAMBIAR ROL

  abrirModalRol(usuario: UsuarioAdmin) {
    this.usuarioSeleccionado = usuario;
    this.rolSeleccionado = usuario.roles[0];
    this.mostrarModalRol = true;
  }

  guardarRol() {
    this.adminService
      .cambiarRol(this.usuarioSeleccionado.id, this.rolSeleccionado)
      .subscribe(() => {
        this.mostrarModalRol = false;
        this.cargarUsuarios();
      });
  }

  // 🔥 CREAR USUARIO

  abrirModalCrear() {
    this.mostrarModalCrear = true;
  }

  crearUsuario() {
    this.adminService
      .crearUsuario(this.nuevoUsuario)
      .subscribe(() => {

        this.mostrarModalCrear = false;

        this.nuevoUsuario = {
          nombre: '',
          email: '',
          password: '',
          telefono: '',
          rol: ''
        };

        this.cargarUsuarios();
      });
  }

  siguientePagina() {
    if (!this.usuarios.last) {
      this.page++;
      this.cargarUsuarios();
    }
  }

  paginaAnterior() {
    if (!this.usuarios.first) {
      this.page--;
      this.cargarUsuarios();
    }
  }
}
