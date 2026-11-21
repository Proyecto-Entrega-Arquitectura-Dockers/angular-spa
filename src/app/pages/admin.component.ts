import { Component, OnInit, signal } from '@angular/core';
import { DatePipe, DecimalPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ProxyWSAdmin } from '../core/proxy-ws-admin.service';
import { mensajeDeError } from '../core/auth.interceptor';
import { Bien, DatosBien, Subasta } from '../core/models';

@Component({
  standalone: true,
  imports: [FormsModule, DatePipe, DecimalPipe],
  template: `
    <h2>Administración</h2>
    @if (error()) { <div class="error">{{ error() }}</div> }

    <div class="tarjeta">
      <h3 style="margin-top:0">{{ editando() ? 'Editar bien #' + editando() : 'Nuevo bien' }}</h3>
      <div class="fila">
        <input style="max-width:200px" placeholder="Nombre" [(ngModel)]="form.nombre">
        <input style="max-width:160px" placeholder="Categoría" [(ngModel)]="form.categoria">
        <input style="max-width:160px" type="number" min="0" placeholder="Valor mínimo" [(ngModel)]="form.valorMinimo">
      </div>
      <label>Descripción</label>
      <textarea rows="2" [(ngModel)]="form.descripcion"></textarea>
      <div class="fila" style="margin-top:10px">
        <button (click)="guardarBien()">{{ editando() ? 'Guardar cambios' : 'Crear bien' }}</button>
        @if (editando()) { <button class="sec" (click)="limpiar()">Cancelar edición</button> }
      </div>
    </div>

    <div class="tarjeta">
      <h3 style="margin-top:0">Bienes</h3>
      <table>
        <thead><tr><th>#</th><th>Nombre</th><th>Categoría</th><th>Mínimo</th><th>Activo</th><th></th></tr></thead>
        <tbody>
          @for (b of bienes(); track b.id) {
            <tr>
              <td>{{ b.id }}</td><td>{{ b.nombre }}</td><td>{{ b.categoria }}</td>
              <td>\${{ b.valorMinimo | number:'1.0-0' }}</td><td>{{ b.activo ? 'Sí' : 'No' }}</td>
              <td class="fila">
                <button class="sec" (click)="editar(b)">Editar</button>
                @if (b.activo) { <button class="peligro" (click)="desactivar(b)">Desactivar</button> }
              </td>
            </tr>
          }
        </tbody>
      </table>
    </div>

    <div class="tarjeta">
      <h3 style="margin-top:0">Nueva subasta</h3>
      <div class="fila">
        <select style="max-width:240px" [(ngModel)]="nuevaBienId">
          <option [ngValue]="null">Seleccione un bien</option>
          @for (b of bienesActivos(); track b.id) { <option [ngValue]="b.id">{{ b.nombre }}</option> }
        </select>
        <input style="max-width:210px" type="datetime-local" [(ngModel)]="nuevaInicio" title="Inicio">
        <input style="max-width:210px" type="datetime-local" [(ngModel)]="nuevaCierre" title="Cierre">
        <button (click)="crearSubasta()">Crear subasta</button>
      </div>
    </div>

    <div class="tarjeta">
      <h3 style="margin-top:0">Subastas</h3>
      <table>
        <thead><tr><th>#</th><th>Bien</th><th>Inicio</th><th>Cierre</th><th>Estado</th><th></th></tr></thead>
        <tbody>
          @for (s of subastas(); track s.id) {
            <tr>
              <td>{{ s.id }}</td><td>{{ nombreBien(s.bienId) }}</td>
              <td>{{ s.fechaInicio | date:'short' }}</td><td>{{ s.fechaCierre | date:'short' }}</td>
              <td><span class="etiqueta">{{ s.estado }}</span></td>
              <td>@if (s.estado === 'ACTIVA') { <button class="peligro" (click)="cancelar(s)">Cancelar</button> }</td>
            </tr>
          }
        </tbody>
      </table>
    </div>
  `
})
export class AdminComponent implements OnInit {
  bienes = signal<Bien[]>([]);
  subastas = signal<Subasta[]>([]);
  error = signal('');
  editando = signal<number | null>(null);
  form: DatosBien = { nombre: '', descripcion: '', categoria: '', valorMinimo: 0 };
  nuevaBienId: number | null = null; nuevaInicio = ''; nuevaCierre = '';

  constructor(private api: ProxyWSAdmin) {}
  ngOnInit() { this.cargar(); }

  cargar() {
    this.api.bienes().subscribe({ next: b => this.bienes.set(b), error: e => this.error.set(mensajeDeError(e)) });
    this.api.subastas().subscribe({ next: s => this.subastas.set(s), error: e => this.error.set(mensajeDeError(e)) });
  }

  bienesActivos() { return this.bienes().filter(b => b.activo); }
  nombreBien(id: number) { return this.bienes().find(b => b.id === id)?.nombre ?? `#${id}`; }

  guardarBien() {
    this.error.set('');
    const id = this.editando();
    const op = id ? this.api.actualizarBien(id, this.form) : this.api.crearBien(this.form);
    op.subscribe({ next: () => { this.limpiar(); this.cargar(); }, error: e => this.error.set(mensajeDeError(e)) });
  }
  editar(b: Bien) {
    this.editando.set(b.id);
    this.form = { nombre: b.nombre, descripcion: b.descripcion, categoria: b.categoria, valorMinimo: b.valorMinimo };
  }
  limpiar() { this.editando.set(null); this.form = { nombre: '', descripcion: '', categoria: '', valorMinimo: 0 }; }
  desactivar(b: Bien) { this.api.desactivarBien(b.id).subscribe({ next: () => this.cargar(), error: e => this.error.set(mensajeDeError(e)) }); }

  crearSubasta() {
    if (this.nuevaBienId === null || !this.nuevaInicio || !this.nuevaCierre) { this.error.set('Elija el bien y las dos fechas.'); return; }
    this.error.set('');
    // datetime-local es hora local del navegador; toISOString la convierte al instante UTC que espera SSO.
    this.api.crearSubasta(this.nuevaBienId, new Date(this.nuevaInicio).toISOString(), new Date(this.nuevaCierre).toISOString()).subscribe({
      next: () => { this.nuevaBienId = null; this.nuevaInicio = ''; this.nuevaCierre = ''; this.cargar(); },
      error: e => this.error.set(mensajeDeError(e))
    });
  }
  cancelar(s: Subasta) { this.api.cancelarSubasta(s.id).subscribe({ next: () => this.cargar(), error: e => this.error.set(mensajeDeError(e)) }); }
}
