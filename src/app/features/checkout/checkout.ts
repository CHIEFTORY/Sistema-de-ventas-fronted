import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CartItem, CartService } from '../../core/services/cart.service';
import { PedidoService } from '../../core/services/pedido.service';
import { PagoService } from '../../core/services/pago.service';
import {ActivatedRoute, Router, RouterLink} from '@angular/router';
import { PedidoResponseDTO } from '../../core/models/pedido-response.model';
import {NgForOf, NgIf} from '@angular/common';
import {Product} from '../../core/models/product.model';
import {FormBuilder, FormGroup, ReactiveFormsModule, Validators} from '@angular/forms';
import {UBIGEO_PERU} from '../../data/ubigeo-peru';
import {environment} from '../../environment/environment';

declare var Culqi: any;

@Component({
  selector: 'app-checkout',
  templateUrl: './checkout.html',
  imports: [
    RouterLink,
    NgForOf,
    NgIf,
    ReactiveFormsModule
  ],
  styleUrl: './checkout.scss'
})
export class Checkout implements OnInit {

  items: CartItem[] = [];
  subtotal = 0;
  envio = 0;
  total = 0;
  loading = false;
  formError = '';

  direccionForm!: FormGroup;
  pedidoCreado?: any;
  pedidoIdExistente?: number;

  departamentos: string[] = UBIGEO_PERU.map(d => d.departamento);
  provincias: string[] = [];
  distritos: string[] = [];

  constructor(
    private fb: FormBuilder,
    private cartService: CartService,
    private pedidoService: PedidoService,
    private pagoService: PagoService,
    private router: Router,
    private route: ActivatedRoute,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {

    this.direccionForm = this.fb.group({
      pais: [{ value: 'Perú', disabled: true }],
      departamento: ['', Validators.required],
      provincia: ['', Validators.required],
      distrito: ['', Validators.required],
      direccionLinea1: ['', Validators.required],
      direccionLinea2: [''],
      codigoPostal: ['', Validators.required],
      telefonoContacto: ['', Validators.required]
    });

    // 🔥 UBIGEO DINÁMICO
    this.direccionForm.get('departamento')?.valueChanges.subscribe(dep => {

      if (!dep) {
        this.provincias = [];
        this.distritos = [];
        return;
      }

      const departamento = UBIGEO_PERU.find(d => d.departamento === dep);

      this.provincias = departamento
        ? departamento.provincias.map(p => p.provincia)
        : [];

      this.distritos = [];

      this.direccionForm.patchValue({
        provincia: '',
        distrito: ''
      });

      this.cdr.detectChanges();
    });

    this.direccionForm.get('provincia')?.valueChanges.subscribe(prov => {

      const dep = this.direccionForm.get('departamento')?.value;

      const departamento = UBIGEO_PERU.find(d => d.departamento === dep);
      const provincia = departamento?.provincias.find(p => p.provincia === prov);

      this.distritos = provincia ? provincia.distritos : [];

      this.direccionForm.patchValue({
        distrito: ''
      });

      this.cdr.detectChanges();
    });

    // 🔥 Detectar si es reintento
    const id = this.route.snapshot.paramMap.get('pedidoId');

    if (id) {
      this.pedidoIdExistente = +id;
      this.cargarPedidoExistente(this.pedidoIdExistente);
    } else {
      this.inicializarCarrito();
    }

    // 🔥 Listener Culqi
    (window as any).culqi = () => {

      if (Culqi.token && this.pedidoCreado) {

        this.pagoService.procesarPago({
          pedidoId: this.pedidoCreado.id,
          sourceId: Culqi.token.id
        }).subscribe({
          next: () => {
            this.cartService.clear();
            this.loading = false;
            this.router.navigate(['/pago', this.pedidoCreado!.id]);
          },
          error: () => {
            this.loading = false;
          }
        });
      }
    };
  }

  // 🔥 Carrito normal
  inicializarCarrito() {
    this.cartService.cart$.subscribe(items => {
      this.items = items;
      this.subtotal = this.cartService.getTotal();
      this.total = this.subtotal + this.envio;
      this.cdr.detectChanges();
    });
  }

  // 🔥 Cargar pedido existente
  cargarPedidoExistente(id: number) {

    this.loading = true;

    this.pedidoService.getPedidoDetalle(id)
      .subscribe({
        next: (pedido) => {

          this.pedidoCreado = pedido;

          this.items = pedido.detalles.map((d: any) => ({
            product: d.producto,
            quantity: d.cantidad
          }));

          this.subtotal = pedido.subtotal;
          this.envio = pedido.costoEnvio;
          this.total = pedido.total;

          // 🔥 Cargar UBIGEO antes del patch
          const departamento = UBIGEO_PERU.find(d => d.departamento === pedido.departamento);

          this.provincias = departamento
            ? departamento.provincias.map(p => p.provincia)
            : [];

          const provincia = departamento?.provincias.find(p => p.provincia === pedido.provincia);

          this.distritos = provincia ? provincia.distritos : [];

          this.direccionForm.patchValue({
            departamento: pedido.departamento,
            provincia: pedido.provincia,
            distrito: pedido.distrito,
            direccionLinea1: pedido.direccionLinea1,
            direccionLinea2: pedido.direccionLinea2,
            codigoPostal: pedido.codigoPostal,
            telefonoContacto: pedido.telefonoContacto
          });

          this.loading = false;
          this.cdr.detectChanges();
        },
        error: () => {
          this.loading = false;
        }
      });
  }

  confirmarPedido(): void {

    if (this.loading) return;

    if (this.direccionForm.invalid) {
      this.formError = 'Completa todos los campos obligatorios.';
      this.direccionForm.markAllAsTouched();
      return;
    }

    this.loading = true;

    // 🔁 Reintento
    if (this.pedidoIdExistente) {
      this.router.navigate(['/pago', this.pedidoIdExistente]);
      return;
    }

    // 🆕 Nuevo pedido
    const request = {
      items: this.items.map(i => ({
        productoId: i.product.id,
        cantidad: i.quantity
      })),
      pais: 'Perú',
      ...this.direccionForm.getRawValue()
    };

    this.pedidoService.crearPedido(request)
      .subscribe({
        next: (pedido) => {
          this.pedidoCreado = pedido;
          this.router.navigate(['/pago', pedido.id]);
        },
        error: () => {
          this.loading = false;
        }
      });
  }

  volverAlCarrito() {
    this.router.navigate(['/cart']);
  }

  getCheckoutImage(product: any): string {

    if (!product.imagenes || product.imagenes.length === 0) {
      return 'assets/no-image.png';
    }

    const imagen = product.imagenes[0];

    if (!imagen?.url) return 'assets/no-image.png';

    return imagen.url.startsWith('http')
      ? imagen.url
      : 'http://localhost:8080' + imagen.url;
  }
}

