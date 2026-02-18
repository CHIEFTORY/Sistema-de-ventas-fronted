import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { ProductsComponent } from './pages/products/products';
import {LayoutComponent} from './layout/layout';
import {DashboardComponent} from './dashboard/dashboard';
import {Pedidos} from './pages/pedidos/pedidos';
import {PedidoDetalle} from './pages/pedido-detalle/pedido-detalle';
import { CategoriasComponent} from './pages/categorias/categorias';
import {PagosComponent} from './pages/pagos/pagos';
import {UsuariosComponent} from './pages/usuarios/usuarios';


const routes: Routes = [
  {
    path: '',
    component: LayoutComponent,
    children: [
      {
        path: 'dashboard',
        component: DashboardComponent
      },
      {
        path: 'products',
        component: ProductsComponent
      },
      {
        path: 'pedidos',
        component: Pedidos
      },
      {
        path: '',
        redirectTo: 'dashboard',
        pathMatch: 'full'
      },
      {
        path: 'pedidos/:id',
        component: PedidoDetalle
      },
      {
        path: 'categorias',
        component: CategoriasComponent
      },
      {
        path: 'pagos',
        component: PagosComponent
      },
      {
        path: 'usuarios',
        component: UsuariosComponent
      }

    ]
  }
];



@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class AdminRoutingModule {}
