import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { environment } from '../../environments/environment';
import { AuthService } from './auth.service';

/** Agrega el Bearer a las llamadas al backend y cierra la sesión si el token ya no sirve. */
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthService);
  const token = auth.token;
  const esLogin = req.url.includes('/api/auth/');
  const peticion = token && req.url.startsWith(environment.apiBase) && !esLogin
    ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } })
    : req;
  return next(peticion).pipe(
    catchError((e: HttpErrorResponse) => {
      if (e.status === 401 && !esLogin) auth.logout();
      return throwError(() => e);
    })
  );
};

export function mensajeDeError(e: unknown): string {
  const h = e as HttpErrorResponse;
  if (h?.status === 0) return 'No se pudo contactar al servidor.';
  return h?.error?.error ?? 'Ocurrió un error inesperado.';
}
