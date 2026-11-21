import { Component, OnInit, signal } from '@angular/core';
import { DatePipe, DecimalPipe } from '@angular/common';
import { ProxyWSCliente } from '../core/proxy-ws-cliente.service';
import { mensajeDeError } from '../core/auth.interceptor';
import { Oferta } from '../core/models';

@Component({
  standalone: true,
  imports: [DatePipe, DecimalPipe],
  template: `
    <h2>Mis ofertas</h2>
    @if (error()) { <div class="error">{{ error() }}</div> }
    <div class="tarjeta">
      @if (ofertas().length === 0) { <p>Aún no ha hecho ofertas.</p> } @else {
        <table>
          <thead><tr><th>Fecha</th><th>Subasta</th><th>Valor</th><th>Estado</th></tr></thead>
          <tbody>
            @for (o of ofertas(); track o.id) {
              <tr>
                <td>{{ o.fecha | date:'short' }}</td>
                <td>#{{ o.subastaId }}</td>
                <td>\${{ o.valor | number:'1.0-0' }}</td>
                <td><span class="etiqueta" [class.bien]="o.estado==='LIDER'||o.estado==='GANADORA'" [class.mal]="o.estado==='PERDEDORA'">{{ o.estado }}</span></td>
              </tr>
            }
          </tbody>
        </table>
      }
    </div>
    <button class="sec" (click)="cargar()">Actualizar</button>
  `
})
export class OfertasComponent implements OnInit {
  ofertas = signal<Oferta[]>([]);
  error = signal('');
  constructor(private api: ProxyWSCliente) {}
  ngOnInit() { this.cargar(); }
  cargar() { this.api.misOfertas().subscribe({ next: o => this.ofertas.set(o), error: e => this.error.set(mensajeDeError(e)) }); }
}
