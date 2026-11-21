import { Injectable, computed, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { tap } from 'rxjs';
import { environment } from '../../environments/environment';
import { LoginRespuesta } from './models';

interface Sesion { token: string; nombre: string; rol: string; }

/** Solo guarda el token que entrega el Autenticador; no toma ninguna decisión de negocio. */
@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly clave = 'sso.sesion';
  private readonly _sesion = signal<Sesion | null>(this.leer());
  readonly sesion = this._sesion.asReadonly();
  readonly esAdmin = computed(() => this._sesion()?.rol === 'ADMIN');

  constructor(private http: HttpClient, private router: Router) {}

  login(cedula: string, password: string, admin: boolean) {
    const ruta = admin ? '/api/auth/admin/login' : '/api/auth/login';
    return this.http.post<LoginRespuesta>(environment.apiBase + ruta, { cedula, password }).pipe(
      tap(r => {
        const s: Sesion = { token: r.token, nombre: r.nombre, rol: r.rol };
        sessionStorage.setItem(this.clave, JSON.stringify(s));
        this._sesion.set(s);
      })
    );
  }

  logout(): void {
    sessionStorage.removeItem(this.clave);
    this._sesion.set(null);
    this.router.navigate(['/login']);
  }

  get token(): string | null { return this._sesion()?.token ?? null; }

  private leer(): Sesion | null {
    try { return JSON.parse(sessionStorage.getItem(this.clave) ?? 'null'); } catch { return null; }
  }
}
