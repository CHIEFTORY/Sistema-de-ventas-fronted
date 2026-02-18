import {ChangeDetectorRef, Component, OnInit} from '@angular/core';
import {Categoria, CategoriaService} from '../../../../core/services/categoria.service';
import {NgClass, NgForOf, NgIf} from '@angular/common';
import {FormsModule} from '@angular/forms';

@Component({
  selector: 'app-categorias',
  imports: [
    NgClass,
    NgForOf,
    NgIf,
    FormsModule
  ],
  templateUrl: './categorias.html',
  styleUrl: './categorias.scss',
})
export class CategoriasComponent implements OnInit {

  categorias: Categoria[] = [];
  error = '';

  modoEdicion = false;

  categoriaForm: Partial<Categoria> = {

    nombre: '',
    descripcion: '',
    activa: true
  };

  constructor(
    private categoriaService: CategoriaService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.cargarCategorias();
  }

  cargarCategorias(): void {
    this.categoriaService.getCategorias().subscribe({
      next: (data) => {
        this.categorias = data;
        this.cdr.detectChanges();
      },
      error: () => {
        this.error = 'Error al cargar categorías';
        this.cdr.detectChanges();
      }
    });
  }

  guardar(): void {
    if (!this.categoriaForm.nombre) return;

    if (this.modoEdicion && this.categoriaForm.id) {
      this.categoriaService
        .actualizar(this.categoriaForm.id, this.categoriaForm)
        .subscribe(() => {
          this.resetForm();
          this.cargarCategorias();
        });
    } else {
      this.categoriaService
        .crear(this.categoriaForm)
        .subscribe(() => {
          this.resetForm();
          this.cargarCategorias();
        });
    }
  }

  editar(cat: Categoria): void {
    this.categoriaForm = { ...cat };
    this.modoEdicion = true;
    this.cdr.detectChanges();
  }

  toggleEstado(cat: Categoria): void {

    const actualizado: Categoria = {
      ...cat,
      activa: !cat.activa
    };

    this.categoriaService
      .actualizar(cat.id, actualizado)
      .subscribe({
        next: () => {
          // Actualizamos localmente sin esperar recarga completa
          const index = this.categorias.findIndex(c => c.id === cat.id);
          if (index !== -1) {
            this.categorias[index].activa = actualizado.activa;
          }

          this.cdr.detectChanges(); // 🔥 Forzar actualización visual
        }
      });
  }


  eliminarCategoria(id: number) {

    if (!confirm('¿Seguro que deseas eliminar esta categoría?')) {
      return;
    }

    this.categoriaService.eliminar(id).subscribe({
      next: () => {
        this.cargarCategorias();
        this.cdr.detectChanges();// 👈 refresca desde backend
      },
      error: (err) => {
        alert(err.error?.message || 'No se puede eliminar la categoría');
      }
    });
  }


  resetForm(): void {
    this.categoriaForm = {
      nombre: '',
      descripcion: '',
      activa: true
    };
    this.modoEdicion = false;
    this.cdr.detectChanges();
  }
}

