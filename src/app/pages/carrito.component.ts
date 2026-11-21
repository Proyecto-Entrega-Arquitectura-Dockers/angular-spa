import { Component, OnInit, signal } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { ProxyWSCliente } from '../core/proxy-ws-cliente.service';
import { mensajeDeError } from '../core/auth.interceptor';
import { CarritoItem, ResultadoItem } from '../core/models';

@Component({
  standalone: true,
  imports: [DecimalPipe],
  template: `
    <h2>Carrito de ofertas</h2>
    @if (error()) { <div class="error">{{ error() }}</div> }
    @if (mensaje()) { <div class="ok">{{ mensaje() }}</div> }
    <div class="tarjeta">
      @if (items().length === 0) { <p>El carrito está vacío.</p> } @else {
        <table>
          <thead><tr><th>Subasta</th><th>Oferta</th><th></th></tr></thead>
          <tbody>
            @for (i of items(); track i.id) {
              <tr>
                <td>#{{ i.subastaId }}</td>
                <td>\${{ i.valor | number:'1.0-0' }}</td>
                <td><button class="peligro" (click)="quitar(i)">Quitar</button></td>
              </tr>
            }
          </tbody>
        </table>
        <div style="margin-top:14px"><button (click)="enviar()">Enviar todas las ofertas</button></div>
      }
    </div>
    @if (resultados().length) {
      <div class="tarjeta">
        <h3 style="margin-top:0">Resultado del envío</h3>
        @for (r of resultados(); track r.subastaId) {
          <p><span class="etiqueta" [class.bien]="r.ok" [class.mal]="!r.ok">Subasta #{{ r.subastaId }}</span> {{ r.mensaje }}</p>
        }
      </div>
    }
  `
})
export class CarritoComponent implements OnInit {
  items = signal<CarritoItem[]>([]);
  resultados = signal<ResultadoItem[]>([]);
  error = signal(''); mensaje = signal('');

  constructor(private api: ProxyWSCliente) {}
  ngOnInit() { this.cargar(); }

  cargar() { this.api.carrito().subscribe({ next: i => this.items.set(i), error: e => this.error.set(mensajeDeError(e)) }); }

  quitar(i: CarritoItem) {
    this.api.quitarDelCarrito(i.subastaId).subscribe({ next: () => this.cargar(), error: e => this.error.set(mensajeDeError(e)) });
  }

  enviar() {
    this.error.set(''); this.mensaje.set('');
    this.api.enviarCarrito().subscribe({
      next: r => { this.resultados.set(r.resultados); this.mensaje.set(r.mensaje); this.cargar(); },
      error: e => this.error.set(mensajeDeError(e))
    });
  }
}
