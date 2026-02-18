import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { CategoriaService, Categoria } from '../../../core/services/categoria.service';
import { Observable } from 'rxjs';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './home.html',
  styleUrl: './home.scss',
})
export class Home {

  // 👇 Ahora usamos observable en vez de array normal
  categorias$: Observable<Categoria[]>;

  constructor(
    public authService: AuthService,
    private categoriaService: CategoriaService
  ) {
    // 👇 Se carga automáticamente
    this.categorias$ = this.categoriaService.getCategoriasPublic();
  }

  getIcon(nombre: string): string {
    switch (nombre.toLowerCase()) {
      case 'redes': return 'icon-globe';
      case 'seguridad': return 'icon-lock';
      case 'cableado': return 'icon-plug';
      case 'accesorios': return 'icon-tools';
      case 'equipos empresariales': return 'icon-building';
      default: return 'icon-box';
    }
  }

}
