import {ChangeDetectorRef, Component, HostListener, OnDestroy, OnInit} from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import {CartItem, CartService} from '../../core/services/cart.service';
import {Subscription} from 'rxjs';
import {PedidoService} from '../../core/services/pedido.service';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './navbar.html',
  styleUrl: './navbar.scss'
})
export class Navbar implements OnInit, OnDestroy {

  cartCount = 0;
  animateBadge = false;

  pendientes = 0; // 🔥 NUEVO

  isAuthenticated = false;
  isAdmin = false;

  menuOpen = false;

  private cartSub?: Subscription;
  private authSub?: Subscription;

  constructor(
    private authService: AuthService,
    private router: Router,
    private cartService: CartService,
    private pedidoService: PedidoService, // 🔥 NUEVO
    private cdr: ChangeDetectorRef
) {}

  ngOnInit(): void {

    this.authSub = this.authService.authState$
      .subscribe(isAuth => {
        this.isAuthenticated = isAuth;
        this.isAdmin = this.authService.isAdmin();

        if (isAuth) {
          this.cargarPendientes(); // 🔥 cargar cuando inicia sesión
        } else {
          this.pendientes = 0;
        }
        this.cdr.detectChanges();
      });

    this.cartSub = this.cartService.cart$
      .subscribe(items => {
        const newCount = items.reduce((sum, item) => sum + item.quantity, 0);

        if (newCount !== this.cartCount) {
          this.animateBadge = true;
          setTimeout(() => this.animateBadge = false, 400);
        }

        this.cartCount = newCount;
        this.cdr.detectChanges();
      });
  }

  cargarPendientes() {
    this.pedidoService.contarPendientes()
      .subscribe({
        next: res => {
          this.pendientes = res.cantidad;
          this.cdr.detectChanges(); // 🔥 importante
        },
        error: () => {
          this.pendientes = 0;
          this.cdr.detectChanges();
        }
      });
  }

  ngOnDestroy(): void {
    this.cartSub?.unsubscribe();
    this.authSub?.unsubscribe();
  }

  @HostListener('document:click')
  closeMenu() {
    this.menuOpen = false;
  }

  toggleMenu(event: Event) {
    event.stopPropagation();
    this.menuOpen = !this.menuOpen;
  }

  logout(): void {
    this.authService.logout();
    this.menuOpen = false;
    this.pendientes = 0; // 🔥 limpiar
    this.router.navigate(['/']);
    this.cdr.detectChanges();
  }
}




