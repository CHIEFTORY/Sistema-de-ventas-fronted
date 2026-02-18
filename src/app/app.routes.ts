import { Routes } from '@angular/router';
import {authGuard} from './core/guards/auth-guard';
import {adminGuard} from './core/guards/admin.guard.';
import {PagoExitosoComponent} from './features/pago-exitoso/pago-exitoso';
import {MisPedidosComponent} from './features/mis-pedidos/mis-pedidos';

export const routes: Routes = [

  {
    path: '',
    redirectTo: 'home',
    pathMatch: 'full'
  },

  {
    path: '',
    loadComponent: () =>
      import('./features/public/public-layout.component')
        .then(m => m.PublicLayout),
    children: [

      {
        path: 'home',
        loadComponent: () =>
          import('./features/home/home/home')
            .then(m => m.Home)
      },

      {
        path: 'catalogo',
        loadComponent: () =>
          import('./features/products/catalog/catalog')
            .then(m => m.Catalog)
      },

      {
        path: 'cart',
        loadComponent: () =>
          import('./features/cart/cart')
            .then(m => m.Cart)
      },
      {
        path: 'checkout',
        canActivate: [authGuard],
        loadComponent: () =>
          import('./features/checkout/checkout')
            .then(m => m.Checkout)
      },
      {
        path: 'pago/:id',
        loadComponent: () =>
          import('./features/pago/pago')
            .then(m => m.PagoComponent)
      },

      {
        path: 'login',
        loadComponent: () =>
          import('./features/auth/login/login')
            .then(m => m.Login)
      },



    ]
  },
  {
    path: 'pago-exitoso/:id',
    component: PagoExitosoComponent
  },

  {
    path: 'mis-pedidos',
    component: MisPedidosComponent
  },


  {
    path: 'admin',
    canActivate: [adminGuard],
    loadChildren: () =>
      import('./features/admin/admin-module')
        .then(m => m.AdminModule)
  }

];


