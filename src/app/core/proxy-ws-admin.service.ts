import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';
import { Bien, DatosBien, Subasta } from './models';

/** Único punto de acceso del portal de administración a SSO. */
@Injectable({ providedIn: 'root' })
export class ProxyWSAdmin {
  private readonly b = environment.apiBase + '/api/admin';
  constructor(private http: HttpClient) {}

  bienes() { return this.http.get<Bien[]>(`${this.b}/bienes`); }
  crearBien(d: DatosBien) { return this.http.post<Bien>(`${this.b}/bienes`, d); }
  actualizarBien(id: number, d: DatosBien) { return this.http.put<Bien>(`${this.b}/bienes/${id}`, d); }
  desactivarBien(id: number) { return this.http.delete<void>(`${this.b}/bienes/${id}`); }
  subastas() { return this.http.get<Subasta[]>(`${this.b}/subastas`); }
  crearSubasta(bienId: number, fechaInicio: string, fechaCierre: string) {
    return this.http.post<Subasta>(`${this.b}/subastas`, { bienId, fechaInicio, fechaCierre });
  }
  cancelarSubasta(id: number) { return this.http.delete<void>(`${this.b}/subastas/${id}`); }
}
