import { Component, OnInit, ChangeDetectorRef, OnDestroy } from '@angular/core';
import { CommonModule, NgIf, NgForOf, JsonPipe } from '@angular/common';
import { ProductService } from '../../../core/services/product.service';
import { Product } from '../../../core/models/product.model';
import { Page } from '../../../core/models/page.model';
import { ActivatedRoute, Router, RouterLink, RouterModule } from '@angular/router';
import {BehaviorSubject, debounceTime, Subject, Subscription} from 'rxjs';
import { FormsModule } from '@angular/forms';
import { CategoriaService, Categoria } from '../../../core/services/categoria.service';
import {CartItem, CartService} from '../../../core/services/cart.service';

@Component({
  selector: 'app-catalog',
  standalone: true,
  imports: [
    CommonModule,
    NgIf,
    NgForOf,
    JsonPipe,
    RouterLink,
    RouterModule,
    FormsModule
  ],
  templateUrl: './catalog.html',
  styleUrls: ['./catalog.scss']
})
export class Catalog implements OnInit, OnDestroy {

  hoveredProductId: number | null = null;
  hoverIndexes: { [productId: number]: number } = {};
  hoverIntervals: { [productId: number]: any } = {};


  products: Product[] = [];
  loading = true;

  currentPage = 0;
  totalPages = 0;
  nombreCategoria?: string;

  // 🔥 filtros
  searchTerm: string = '';
  selectedCategory: string = '';
  sortOption: string = '';

  categorias: Categoria[] = [];


  categoriaId?: number;
  private searchSubject = new Subject<string>();
  private cartSubject = new BehaviorSubject<CartItem[]>([]);
  cart$ = this.cartSubject.asObservable();

  private routeSub?: Subscription;



  constructor(
    private productService: ProductService,
    private categoriaService: CategoriaService,
    private route: ActivatedRoute,
    private cartService: CartService,   // 👈 agregar
    private router: Router,
    private cdr: ChangeDetectorRef,

  ) {}

  ngOnInit(): void {

    // 🔥 Cargar categorías para el dropdown
    this.categoriaService.getCategorias().subscribe({
      next: (data) => {
        this.categorias = data;

        this.actualizarNombreCategoria();   // 🔥 recalcula aquí también

        this.cdr.detectChanges();
      }
    });


    this.searchSubject
      .pipe(debounceTime(400))
      .subscribe(() => {
        this.applyFilters();
      });

    // 🔥 Escuchar cambios en query params
    this.routeSub = this.route.queryParams.subscribe(params => {

      const categoria = params['categoria'];

      this.categoriaId = categoria ? Number(categoria) : undefined;

      this.actualizarNombreCategoria();  // 🔥 aquí

      this.loadProducts();
    });



  }

  ngOnDestroy(): void {
    this.routeSub?.unsubscribe();
  }

  // 🔥 Aplicar filtros desde UI
  applyFilters() {

    const queryParams: any = {};

    if (this.selectedCategory) {
      queryParams.categoria = this.selectedCategory;
    }

    if (this.searchTerm) {
      queryParams.search = this.searchTerm;
    }

    if (this.sortOption) {
      queryParams.sort = this.sortOption;
    }

    this.router.navigate([], {
      relativeTo: this.route,
      queryParams,
      queryParamsHandling: ''
    });
  }

  loadProducts(page: number = 0) {

    this.loading = true;

    this.productService.getCatalogo(page, 10, this.categoriaId, this.searchTerm, this.sortOption).subscribe(
      {

        next: (data: Page<Product>) => {

          this.products = data.content.map(p => ({
            ...p,
            imagenes: p.imagenes
              ? [...p.imagenes].sort((a, b) => (a.orden ?? 0) - (b.orden ?? 0))
              : []
          }));

          this.totalPages = data.totalPages;
          this.currentPage = data.number;

          this.loading = false;

          this.cdr.detectChanges();
        },

        error: (err) => {
          console.error("Error cargando productos", err);
          this.loading = false;
        }
      });
  }



  nextPage() {
    if (this.currentPage < this.totalPages - 1) {
      this.loadProducts(this.currentPage + 1);
    }
  }

  previousPage() {
    if (this.currentPage > 0) {
      this.loadProducts(this.currentPage - 1);
    }
  }

  addToCart(product: Product) {
    console.log('Agregando:', product);
    this.cartService.addToCart(product);
  }

  getImageForCard(product: Product): string {

    if (!product.imagenes || product.imagenes.length === 0) {
      return 'assets/no-image.png';
    }

    const id = product.id!;
    const index = this.hoverIndexes[id] ?? 0;

    const imagen = product.imagenes[index];

    if (!imagen?.url) return 'assets/no-image.png';

    return imagen.url.startsWith('http')
      ? imagen.url
      : 'http://localhost:8080' + imagen.url;
  }





  onMouseEnter(product: Product) {

    if (!product.imagenes || product.imagenes.length <= 1) return;

    const id = product.id!;

    this.hoverIndexes[id] = 1;

    clearInterval(this.hoverIntervals[id]);

    this.hoverIntervals[id] = setInterval(() => {
      this.hoverIndexes[id] =
        (this.hoverIndexes[id] + 1) % product.imagenes.length;

      this.cdr.detectChanges();   // 🔥 ESTA ES LA CLAVE

    }, 1200);
  }





  onMouseLeave(product: Product) {

    const id = product.id!;

    clearInterval(this.hoverIntervals[id]);
    this.hoverIndexes[id] = 0;
  }
  private actualizarNombreCategoria() {

    if (!this.categoriaId || this.categorias.length === 0) {
      this.nombreCategoria = undefined;
      return;
    }

    const cat = this.categorias.find(c => c.id === this.categoriaId);
    this.nombreCategoria = cat?.nombre;
  }






  onSearchChange(value: string) {
    this.searchTerm = value;
    this.searchSubject.next(value);
  }

}
