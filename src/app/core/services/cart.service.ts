import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { Product } from '../models/product.model';

export interface CartItem {
  product: Product;
  quantity: number;
}

@Injectable({
  providedIn: 'root'
})
export class CartService {

  private items: CartItem[] = [];

  private cartSubject = new BehaviorSubject<CartItem[]>([]);
  cart$ = this.cartSubject.asObservable();

  constructor() {
    this.loadCart(); // 🔥 cargar al iniciar
  }

  private saveCart() {
    localStorage.setItem('cart', JSON.stringify(this.items));
  }

  private loadCart() {
    const stored = localStorage.getItem('cart');
    if (stored) {
      this.items = JSON.parse(stored);
      this.cartSubject.next([...this.items]);
    }
  }

  addToCart(product: Product) {

    const existing = this.items.find(i => i.product.id === product.id);

    if (existing) {
      existing.quantity++;
    } else {
      this.items.push({
        product,
        quantity: 1
      });
    }

    this.saveCart(); // 🔥 guardar
    this.cartSubject.next([...this.items]);
  }

  remove(productId: number) {
    this.items = this.items.filter(i => i.product.id !== productId);
    this.saveCart();
    this.cartSubject.next([...this.items]);
  }

  decrease(productId: number) {

    const item = this.items.find(i => i.product.id === productId);
    if (!item) return;

    item.quantity--;

    if (item.quantity <= 0) {
      this.remove(productId);
      return;
    }

    this.saveCart();
    this.cartSubject.next([...this.items]);
  }

  clear() {
    this.items = [];
    this.saveCart();
    this.cartSubject.next([]);
  }

  getTotal(): number {
    return this.items.reduce(
      (total, item) => total + item.product.precio * item.quantity,
      0
    );
  }

  clearCart() {
    this.cartSubject.next([]);
    localStorage.removeItem('cart'); // si usas localStorage
  }

}

