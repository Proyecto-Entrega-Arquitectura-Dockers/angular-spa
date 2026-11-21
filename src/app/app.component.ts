import { Component, OnInit, signal } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from './core/auth.service';
import { ProxyWSCliente } from './core/proxy-ws-cliente.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <nav>
      <strong>Subastas SSO</strong>
      @if (auth.sesion(); as s) {
        @if (auth.esAdmin()) {
          <a routerLink="/admin" routerLinkActive="activo">Administración</a>
        } @else {
          <a routerLink="/subastas" routerLinkActive="activo">Subastas</a>
          <a routerLink="/carrito" routerLinkActive="activo">Carrito</a>
          <a routerLink="/ofertas" routerLinkActive="activo">Mis ofertas</a>
          <a routerLink="/compras" routerLinkActive="activo">Mis compras</a>
          <a routerLink="/suscripciones" routerLinkActive="activo">Suscripciones</a>
        }
        <span class="espacio"></span>
        <span>{{ s.nombre }}</span>
        <button class="sec" (click)="auth.logout()">Salir</button>
      }
    </nav>
    <main><router-outlet /></main>
    <div class="pie">Atendido por la instancia SSO: {{ instancia() }}</div>
  `
})
export class AppComponent implements OnInit {
  instancia = signal('—');
  constructor(public auth: AuthService, private api: ProxyWSCliente) {}
  ngOnInit() {
    this.api.instancia().subscribe({ next: r => this.instancia.set(r.puerto), error: () => this.instancia.set('sin conexión') });
  }
}
