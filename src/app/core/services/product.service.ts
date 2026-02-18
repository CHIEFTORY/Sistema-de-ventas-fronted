import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Product } from '../models/product.model';
import {Page} from '../models/page.model';

@Injectable({
  providedIn: 'root'
})
export class ProductService {

  private apiUrl = 'http://localhost:8080/api/productos';

  constructor(private http: HttpClient) {}

  getProducts(
    page: number = 0,
    size: number = 10,
    categoriaId?: number,
    sort?: string,
    search?: string,
    activo?: boolean,
    soloStockBajo?: boolean
  ): Observable<Page<Product>> {

    let url = `${this.apiUrl}?page=${page}&size=${size}`;

    if (categoriaId) {
      url += `&categoriaId=${categoriaId}`;
    }

    if (sort) {
      url += `&sort=${sort}`;
    }

    if (search) {
      url += `&search=${search}`;
    }

    if (activo !== undefined) {
      url += `&activo=${activo}`;
    }

    if (soloStockBajo !== undefined) {
      url += `&soloStockBajo=${soloStockBajo}`;
    }

    return this.http.get<Page<Product>>(url);
  }
  getCatalogo(
    page: number = 0,
    size: number = 12,
    categoriaId?: number,
    search?: string,
    sort?: string
  ): Observable<Page<Product>> {

    let url = `${this.apiUrl}/catalogo?page=${page}&size=${size}`;

    if (categoriaId) {
      url += `&categoriaId=${categoriaId}`;
    }

    if (search) {
      url += `&search=${search}`;
    }

    if (sort) {
      url += `&sort=${sort}`;
    }

    return this.http.get<Page<Product>>(url);
  }



  getProductById(id: number): Observable<Product> {
    return this.http.get<Product>(`${this.apiUrl}/${id}`);
  }

  deleteProduct(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }

  getCategorias(): Observable<any[]> {
    return this.http.get<any[]>('http://localhost:8080/api/categorias');
  }

  // 🔥 CORREGIDO — ahora devuelve Product
  createProduct(product: any): Observable<Product> {
    return this.http.post<Product>(this.apiUrl, product);
  }

  // 🔥 CORREGIDO — tipado
  updateProduct(id: number, product: any): Observable<Product> {
    return this.http.put<Product>(`${this.apiUrl}/${id}`, product);
  }

  // 🚀 NUEVO — subir imágenes
  uploadImages(productId: number, files: File[]): Observable<any> {

    const formData = new FormData();

    files.forEach(file => {
      formData.append('files', file);
    });

    return this.http.post(
      `${this.apiUrl}/${productId}/imagenes`,
      formData
    );
  }

  actualizarProducto(id: number, product: Product) {
    return this.http.put<Product>(
      `${this.apiUrl}/${id}`,
      product
    );
  }


}

