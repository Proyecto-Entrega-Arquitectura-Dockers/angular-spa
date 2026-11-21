import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from './auth.service';

export const soloAutenticado: CanActivateFn = () => {
  const auth = inject(AuthService);
  return auth.sesion() ? true : inject(Router).parseUrl('/login');
};

export const soloCliente: CanActivateFn = () => {
  const auth = inject(AuthService);
  if (!auth.sesion()) return inject(Router).parseUrl('/login');
  return auth.esAdmin() ? inject(Router).parseUrl('/admin') : true;
};

export const soloAdmin: CanActivateFn = () => {
  const auth = inject(AuthService);
  if (!auth.sesion()) return inject(Router).parseUrl('/login');
  return auth.esAdmin() ? true : inject(Router).parseUrl('/subastas');
};
