import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AdminRoutingModule } from './admin-routing-module';
import { ProductsComponent } from './pages/products/products';
import {LayoutComponent} from './layout/layout';
import {DashboardComponent} from './dashboard/dashboard';
import {Pedidos} from './pages/pedidos/pedidos';


@NgModule({

  imports: [
    CommonModule,
    AdminRoutingModule,
    ProductsComponent,
    LayoutComponent,
    DashboardComponent,
    Pedidos
  ]
})
export class AdminModule {}
