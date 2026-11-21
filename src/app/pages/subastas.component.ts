import { Component, OnDestroy, OnInit, signal } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { forkJoin } from 'rxjs';
import { ProxyWSCliente } from '../core/proxy-ws-cliente.service';
import { mensajeDeError } from '../core/auth.interceptor';
import { Bien, Subasta } from '../core/models';

@Component({
  standalone: true,
  imports: [FormsModule, DecimalPipe],
  template: `
    <h2>Subastas activas</h2>
    <div class="fila" style="margin-bottom:14px">
      <input style="max-width:260px" placeholder="Buscar por nombre" [(ngModel)]="texto" (keyup.enter)="cargar()">
      <input style="max-width:200px" placeholder="Categoría" [(ngModel)]="categoria" (keyup.enter)="cargar()">
      <button (click)="cargar()">Buscar</button>
    </div>
    @if (error()) { <div class="error">{{ error() }}</div> }
    @if (mensaje()) { <div class="ok">{{ mensaje() }}</div> }
    <div class="rejilla">
      @for (s of filtradas(); track s.id) {
        <div class="tarjeta">
          <h3 style="margin-top:0">{{ bien(s)?.nombre }}</h3>
          <span class="etiqueta">{{ bien(s)?.categoria }}</span>
          <p>{{ bien(s)?.descripcion }}</p>
          <p>Valor mínimo: <strong>\${{ bien(s)?.valorMinimo | number:'1.0-0' }}</strong></p>
          <p>Cierra en: <strong>{{ restante(s) }}</strong></p>
          <input type="number" min="0" placeholder="Su oferta" [(ngModel)]="valores[s.id]">
          <div class="fila" style="margin-top:8px">
            <button (click)="ofertar(s)">Ofertar</button>
            <button class="sec" (click)="alCarrito(s)">Al carrito</button>
          </div>
        </div>
      } @empty {
        <p>No hay subastas activas que coincidan.</p>
      }
    </div>
  `
})
export class SubastasComponent implements OnInit, OnDestroy {
  texto = ''; categoria = '';
  subastas = signal<Subasta[]>([]);
  bienes = signal<Bien[]>([]);
  ahora = signal(Date.now());
  valores: Record<number, number> = {};
  error = signal(''); mensaje = signal('');
  private reloj?: ReturnType<typeof setInterval>;

  constructor(private api: ProxyWSCliente) {}

  ngOnInit() {
    this.cargar();
    this.reloj = setInterval(() => this.ahora.set(Date.now()), 1000);
  }
  ngOnDestroy() { clearInterval(this.reloj); }

  cargar() {
    this.error.set('');
    forkJoin({ s: this.api.subastas(), b: this.api.catalogo(this.texto.trim(), this.categoria.trim()) }).subscribe({
      next: ({ s, b }) => { this.subastas.set(s); this.bienes.set(b); },
      error: e => this.error.set(mensajeDeError(e))
    });
  }

  bien(s: Subasta) { return this.bienes().find(b => b.id === s.bienId); }
  /** Solo muestra las subastas cuyo bien coincide con la búsqueda (el filtrado real lo hace el catálogo en SSO). */
  filtradas() { return this.subastas().filter(s => !!this.bien(s)); }

  restante(s: Subasta): string {
    const ms = new Date(s.fechaCierre).getTime() - this.ahora();
    if (ms <= 0) return 'cerrando…';
    const t = Math.floor(ms / 1000);
    const h = Math.floor(t / 3600), m = Math.floor((t % 3600) / 60), seg = t % 60;
    return `${h}h ${m}m ${seg}s`;
  }

  ofertar(s: Subasta) {
    const v = this.valores[s.id];
    if (!v) { this.error.set('Escriba el valor de su oferta.'); return; }
    this.error.set(''); this.mensaje.set('');
    this.api.ofertar(s.id, v).subscribe({
      next: r => this.mensaje.set(r.mensaje),
      error: e => this.error.set(mensajeDeError(e))
    });
  }

  alCarrito(s: Subasta) {
    const v = this.valores[s.id];
    if (!v) { this.error.set('Escriba el valor de su oferta.'); return; }
    this.error.set(''); this.mensaje.set('');
    this.api.agregarAlCarrito(s.id, v).subscribe({
      next: () => this.mensaje.set('Agregado al carrito.'),
      error: e => this.error.set(mensajeDeError(e))
    });
  }
}
