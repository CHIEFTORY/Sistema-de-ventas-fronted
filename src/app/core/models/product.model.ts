import {ProductImage} from './product-image.model';

export interface Product {
  id: number;
  nombre: string;
  descripcion: string;
  precio: number;
  stock: number;
  sku: string;
  imagenes: ProductImage[];  // ✅ ahora es array
  activo: boolean;
  categoriaId: number;  // ✅ coincide con backend
}

