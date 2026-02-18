import {Component, OnInit, ChangeDetectorRef, ViewChild, ElementRef} from '@angular/core';
import { CommonModule } from '@angular/common';
import { ProductService } from '../../../../core/services/product.service';
import { Product } from '../../../../core/models/product.model';
import {FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators} from '@angular/forms';
import {CategoriaService} from '../../../../core/services/categoria.service';


@Component({
  selector: 'app-admin-products',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  templateUrl: './products.html',
  styleUrls: ['./products.scss']
})
export class ProductsComponent implements OnInit {
  @ViewChild('formSection') formSection!: ElementRef;
  products: Product[] = [];
  page: number = 0;
  size: number = 10;
  totalPages: number = 0;
  totalElements: number = 0;

  searchTerm: string = '';

  estadoFiltro: string = 'TODOS';
  soloStockBajo: boolean = false;
  categorias: any[] = [];
  categoriaMap: { [key: number]: string } = {};
  categoriaFiltro: number | 'TODAS' = 'TODAS';
  form!: FormGroup;

  showModal: boolean = false;
  editingProduct: any = null;
  selectedFiles: File[] = [];
  imagePreviews: string[] = [];
  productToDelete: number | null = null;


  constructor(
    private productService: ProductService,
    private categoriaService: CategoriaService,
    private cdr: ChangeDetectorRef,
    private fb: FormBuilder// 👈 agregamos
  ) {}

  ngOnInit(): void {

    this.form = this.fb.group({
      nombre: ['', Validators.required],
      descripcion: [''],
      precio: [0, Validators.required],
      stock: [0, Validators.required],
      sku: ['', Validators.required],
      activo: [true],
      categoriaId: [null, Validators.required]
    });

    this.loadCategorias();
    this.loadProducts();
  }



  loadProducts() {

    const categoriaId =
      this.categoriaFiltro === 'TODAS'
        ? undefined
        : this.categoriaFiltro;

    const search =
      this.searchTerm?.trim() || undefined;

    const activo =
      this.estadoFiltro === 'TODOS'
        ? undefined
        : this.estadoFiltro === 'ACTIVOS';

    const soloStock =
      this.soloStockBajo ? true : undefined;

    this.productService.getProducts(
      this.page,
      this.size,
      categoriaId,
      undefined,
      search,
      activo,
      soloStock
    ).subscribe(response => {

      this.products = response.content;
      this.totalPages = response.totalPages;
      this.totalElements = response.totalElements;

      this.cdr.detectChanges();
    });
  }


  onSearchChange(value: string) {
    this.searchTerm = value;
    this.page = 0;
    this.loadProducts();
  }
  onFilterChange() {
    this.page = 0;
    this.loadProducts();
  }




  nextPage() {
    if (this.page < this.totalPages - 1) {
      this.page++;
      this.loadProducts();
    }
  }

  prevPage() {
    if (this.page > 0) {
      this.page--;
      this.loadProducts();
    }
  }


  requestDelete(id: number) {
    this.productToDelete = id;
  }

  confirmDelete() {
    if (!this.productToDelete) return;

    this.productService.deleteProduct(this.productToDelete).subscribe(() => {
      this.productToDelete = null;
      this.loadProducts();
    });
  }

  cancelDelete() {
    this.productToDelete = null;
  }





  loadCategorias() {
    this.productService.getCategorias().subscribe(data => {

      this.categorias = data;

      this.categorias.forEach(c => {
        this.categoriaMap[c.id] = c.nombre;
      });

      this.cdr.detectChanges();
    });
  }

  save() {

    if (this.form.invalid) return;

    const productData = {
      ...this.form.value,
      imagenes: this.editingProduct?.imagenes || []
    };


    // 🔵 UPDATE
    if (this.editingProduct) {

      this.productService
        .updateProduct(this.editingProduct.id, productData)
        .subscribe(updatedProduct => {

          // Reemplazar en el array sin recargar
          this.products = this.products.map(p =>
            p.id === updatedProduct.id ? updatedProduct : p
          );

          this.cdr.detectChanges(); // 🔥 forzar render

          // Subir imágenes si hay
          if (this.selectedFiles.length > 0) {

            this.productService
              .uploadImages(updatedProduct.id, this.selectedFiles)
              .subscribe(() => {
                this.finishSave(false);
              });

          } else {
            this.finishSave(false);
          }

        });

    }

    // 🟢 CREATE
    else {

      this.productService
        .createProduct(productData)
        .subscribe(createdProduct => {

          // 🔥 Insertar arriba para que no se vaya al final
          this.products = [createdProduct, ...this.products];

          this.cdr.detectChanges(); // 🔥 forzar render

          if (this.selectedFiles.length > 0) {

            this.productService
              .uploadImages(createdProduct.id, this.selectedFiles)
              .subscribe(() => {
                this.finishSave(false);
              });

          } else {
            this.finishSave(false);
          }

        });

    }

  }




  editProduct(product: Product) {

    this.showModal = true;

    this.productService.getProductById(product.id)
      .subscribe(fullProduct => {

        this.editingProduct = fullProduct;
        this.form.patchValue(fullProduct);

        this.imagePreviews = fullProduct.imagenes.map(img =>
          `http://localhost:8080${img.url}`
        );

        // 🔥 Scroll automático
        setTimeout(() => {
          this.formSection?.nativeElement.scrollIntoView({
            behavior: 'smooth'
          });
        }, 100);
      });
  }




  finishSave(reload: boolean = true) {
    this.closeForm();

    if (reload) {
      this.loadProducts();
    }

    this.selectedFiles = [];
    this.imagePreviews = [];

    this.cdr.detectChanges();
  }





  handleHeaderClick() {

    // Si está cerrado → abrir
    if (!this.showModal) {
      this.showModal = true;
      this.form.reset({ activo: true });
      this.editingProduct = null;
      return;
    }

    // Si está abierto → confirmar antes de cerrar
    if (this.form.dirty) {

      const confirmClose = confirm(
        'Tienes cambios sin guardar. ¿Seguro que quieres cerrar?'
      );

      if (!confirmClose) return;
    }

    this.closeForm();
  }


  onFilesSelected(event: any) {

    const input = event.target;
    const files: FileList = input.files;

    if (!files) return;

    for (let i = 0; i < files.length; i++) {

      const file = files[i];

      this.selectedFiles.push(file);

      const reader = new FileReader();

      reader.onload = (e: any) => {

        this.imagePreviews.push(e.target.result);

        // 🔥 FORZAR DETECCIÓN
        this.cdr.detectChanges();
      };

      reader.readAsDataURL(file);
    }

    input.value = '';
  }

  removeImage(index: number) {

    // 🔴 Si estamos editando y la imagen es existente
    if (this.editingProduct && this.editingProduct.imagenes?.length) {

      this.editingProduct.imagenes.splice(index, 1);

    } else {

      // 🔵 Si es imagen nueva
      this.selectedFiles.splice(index, 1);
    }

    this.imagePreviews.splice(index, 1);

    this.cdr.detectChanges();
  }





  resetForm() {
    this.form.reset({ activo: true });
    this.editingProduct = null;
  }


  closeForm() {
    this.showModal = false;
    this.form.reset({ activo: true });
    this.editingProduct = null;
  }

  toggleStatus(product: Product) {

    const updated = {
      ...product,
      activo: !product.activo
    };

    this.productService
      .updateProduct(product.id, updated)
      .subscribe(() => {
        this.loadProducts();
      });

  }


  toggleActivo(product: Product) {

    const productoActualizado = {
      id: product.id,
      nombre: product.nombre,
      descripcion: product.descripcion,
      precio: product.precio,
      stock: product.stock,
      sku: product.sku,
      categoriaId: product.categoriaId,
      activo: !product.activo,
      imagenes: [] // 👈 importante
    };

    this.productService
      .actualizarProducto(product.id, productoActualizado)
      .subscribe({
        next: (response) => {

          // 🔥 reemplazar el objeto completo
          this.products = this.products.map(p =>
            p.id === product.id ? response : p
          );

          this.cdr.markForCheck(); // 🔥 importante con OnPush
        }
      });
  }







}
