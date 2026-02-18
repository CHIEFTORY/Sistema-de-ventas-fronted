import { Component } from '@angular/core';
import {Router, RouterOutlet} from '@angular/router';
import { Navbar } from '../../shared/navbar/navbar';
import { FooterComponent } from '../../shared/footer/footer';
import {NgIf} from '@angular/common';

@Component({
  selector: 'app-public-layout',
  standalone: true,
  imports: [RouterOutlet, Navbar, FooterComponent, NgIf],
  templateUrl: './public-layout.component.html',
  styleUrls: ['./public-layout.component.scss']
})
export class PublicLayout {

  constructor(private router: Router) {}

  isMinimalRoute(): boolean {
    const url = this.router.url;
    return url.startsWith('/checkout') || url.startsWith('/pago');
  }





}



