import { Component, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ProxyWSCliente } from '../core/proxy-ws-cliente.service';
import { mensajeDeError } from '../core/auth.interceptor';
import { Suscripcion } from '../core/models';

@Component({
  standalone: true,
  imports: [FormsModule],
  template: `
    <h2>Suscripciones por categoría</h2>
    <p>Reciba un aviso cuando se publique una subasta de las categorías que le interesan.</p>
    @if (error()) { <div class="error">{{ error() }}</div> }
    <div class="tarjeta">
      <div class="fila">
        <input style="max-width:260px" placeholder="Categoría (p. ej. Vehículos)" [(ngModel)]="categoria" (keyup.enter)="suscribir()">
        <button (click)="suscribir()">Suscribirme</button>
      </div>
      <ul>
        @for (s of lista(); track s.id) {
          <li>{{ s.categoria }} <button class="peligro" (click)="cancelar(s)">Cancelar</button></li>
        } @empty { <li>Sin suscripciones.</li> }
      </ul>
    </div>
  `
})
export class SuscripcionesComponent implements OnInit {
  categoria = '';
  lista = signal<Suscripcion[]>([]);
  error = signal('');
  constructor(private api: ProxyWSCliente) {}
  ngOnInit() { this.cargar(); }
  cargar() { this.api.suscripciones().subscribe({ next: l => this.lista.set(l), error: e => this.error.set(mensajeDeError(e)) }); }

  suscribir() {
    if (!this.categoria.trim()) return;
    this.error.set('');
    this.api.suscribir(this.categoria.trim()).subscribe({
      next: () => { this.categoria = ''; this.cargar(); },
      error: e => this.error.set(mensajeDeError(e))
    });
  }
  cancelar(s: Suscripcion) { this.api.cancelarSuscripcion(s.id).subscribe({ next: () => this.cargar(), error: e => this.error.set(mensajeDeError(e)) }); }
}
