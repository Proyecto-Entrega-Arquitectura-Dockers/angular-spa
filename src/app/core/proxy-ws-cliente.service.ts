import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { environment } from '../../environments/environment';
import { Bien, CarritoItem, Compra, Oferta, ResultadoItem, Subasta, Suscripcion } from './models';

/** Único punto de acceso del portal del cliente a SSO (vía NGINX). Sin lógica de negocio. */
@Injectable({ providedIn: 'root' })
export class ProxyWSCliente {
  private readonly b = environment.apiBase + '/api';
  constructor(private http: HttpClient) {}

  catalogo(texto?: string, categoria?: string) {
    let p = new HttpParams();
    if (texto) p = p.set('texto', texto);
    if (categoria) p = p.set('categoria', categoria);
    return this.http.get<Bien[]>(`${this.b}/catalogo`, { params: p });
  }
  subastas() { return this.http.get<Subasta[]>(`${this.b}/subastas`); }
  ofertar(subastaId: number, valor: number) {
    return this.http.post<{ ofertaId: number; mensaje: string }>(`${this.b}/ofertas`, { subastaId, valor });
  }
  misOfertas() { return this.http.get<Oferta[]>(`${this.b}/ofertas`); }
  carrito() { return this.http.get<CarritoItem[]>(`${this.b}/carrito`); }
  agregarAlCarrito(subastaId: number, valor: number) { return this.http.put<CarritoItem>(`${this.b}/carrito`, { subastaId, valor }); }
  quitarDelCarrito(subastaId: number) { return this.http.delete<void>(`${this.b}/carrito/${subastaId}`); }
  enviarCarrito() { return this.http.post<{ resultados: ResultadoItem[]; mensaje: string }>(`${this.b}/carrito/enviar`, {}); }
  suscripciones() { return this.http.get<Suscripcion[]>(`${this.b}/suscripciones`); }
  suscribir(categoria: string) { return this.http.post<Suscripcion>(`${this.b}/suscripciones`, { categoria }); }
  cancelarSuscripcion(id: number) { return this.http.delete<void>(`${this.b}/suscripciones/${id}`); }
  compras() { return this.http.get<Compra[]>(`${this.b}/compras`); }
  iniciarCompra(numero: string) { return this.http.post<{ compra: Compra; mensaje: string }>(`${this.b}/compras/${numero}/iniciar`, {}); }
  instancia() { return this.http.get<{ puerto: string }>(`${this.b}/instancia`); }
}
