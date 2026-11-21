import { Component, OnDestroy, OnInit, signal } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { ProxyWSCliente } from '../core/proxy-ws-cliente.service';
import { mensajeDeError } from '../core/auth.interceptor';
import { Compra } from '../core/models';

@Component({
  standalone: true,
  imports: [DecimalPipe],
  template: `
    <h2>Mis compras</h2>
    @if (error()) { <div class="error">{{ error() }}</div> }
    @if (mensaje()) { <div class="ok">{{ mensaje() }}</div> }
    @for (c of compras(); track c.numeroCompra) {
      <div class="tarjeta">
        <div class="fila">
          <strong>{{ c.numeroCompra }} — {{ c.bien }}</strong>
          <span class="etiqueta" [class.bien]="c.estado==='TERMINADA'" [class.mal]="c.estado==='OFAC_RECHAZADA'||c.estado==='ERROR_INTEGRACION'">{{ c.estado }}</span>
        </div>
        <p>Oferta: \${{ c.valorOferta | number:'1.0-0' }} · Total a pagar: \${{ c.valorTotal | number:'1.0-0' }}</p>
        @if (c.detalle) { <p>{{ c.detalle }}</p> }
        @if (c.estado === 'PENDIENTE_INICIO') {
          <button (click)="iniciar(c)">Iniciar compra</button>
        }
        @if (c.estado === 'ESPERANDO_PAGO' && c.urlPago) {
          <a [href]="c.urlPago" target="_blank" rel="noopener"><button>Ir a pagar en YoPago</button></a>
        }
      </div>
    } @empty {
      <p>Todavía no tiene compras. Se crean cuando gana una subasta.</p>
    }
  `
})
export class ComprasComponent implements OnInit, OnDestroy {
  compras = signal<Compra[]>([]);
  error = signal(''); mensaje = signal('');
  private temporizador?: ReturnType<typeof setInterval>;

  constructor(private api: ProxyWSCliente) {}

  ngOnInit() {
    this.cargar();
    this.temporizador = setInterval(() => this.cargar(), 5000);   // solo refresca lo que SSO ya calculó
  }
  ngOnDestroy() { clearInterval(this.temporizador); }

  cargar() { this.api.compras().subscribe({ next: c => this.compras.set(c), error: e => this.error.set(mensajeDeError(e)) }); }

  iniciar(c: Compra) {
    this.error.set(''); this.mensaje.set('');
    this.api.iniciarCompra(c.numeroCompra).subscribe({
      next: r => { this.mensaje.set(r.mensaje); this.cargar(); },
      error: e => this.error.set(mensajeDeError(e))
    });
  }
}
