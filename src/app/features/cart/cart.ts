import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CartService, CartItem } from '../../core/services/cart.service';
import {AuthService} from '../../core/services/auth.service';
import {Product} from '../../core/models/product.model';
import {Router} from '@angular/router';


@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [
    CommonModule,

  ],
  templateUrl: './cart.html',
  styleUrl: './cart.scss'
})
export class Cart {

  items: CartItem[] = [];
  total = 0;
  mostrarLoginWarning = false;

  constructor(
    public cartService: CartService,
    private router: Router,
    private authService: AuthService
  ) {}

  ngOnInit() {
    this.cartService.cart$.subscribe(items => {
      this.items = items;
      this.total = items.reduce(
        (acc, item) => acc + (item.product.precio * item.quantity),
        0
      );
    });
  }

  getTotal(): number {
    return this.items.reduce((acc, item) =>
      acc + (item.product.precio * item.quantity), 0);
  }

  increase(item: CartItem) {
    this.cartService.addToCart(item.product);
  }

  decrease(item: CartItem) {
    this.cartService.decrease(item.product.id);
  }

  remove(item: CartItem) {
    this.cartService.remove(item.product.id);
  }

  getCartImage(product: Product): string {

    if (!product.imagenes || product.imagenes.length === 0) {
      return 'assets/no-image.png';
    }

    const imagenPrincipal =
      product.imagenes.find(img => img.principal) || product.imagenes[0];

    if (!imagenPrincipal?.url) {
      return 'assets/no-image.png';
    }

    if (imagenPrincipal.url.startsWith('http')) {
      return imagenPrincipal.url;
    }

    return 'http://localhost:8080' + imagenPrincipal.url;
  }


  irACheckout() {

    if (!this.authService.isAuthenticated()) {
      this.mostrarLoginWarning = true;
      return;
    }

    this.router.navigate(['/checkout']);
  }

  irALogin() {
    this.router.navigate(['/login'], {
      queryParams: { returnUrl: '/checkout' }
    });
  }




}
