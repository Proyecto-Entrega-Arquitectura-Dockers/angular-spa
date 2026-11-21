import { Routes } from '@angular/router';
import { soloAdmin, soloCliente } from './core/guards';

export const routes: Routes = [
  { path: 'login', loadComponent: () => import('./pages/login.component').then(m => m.LoginComponent) },
  { path: 'subastas', canActivate: [soloCliente], loadComponent: () => import('./pages/subastas.component').then(m => m.SubastasComponent) },
  { path: 'carrito', canActivate: [soloCliente], loadComponent: () => import('./pages/carrito.component').then(m => m.CarritoComponent) },
  { path: 'ofertas', canActivate: [soloCliente], loadComponent: () => import('./pages/ofertas.component').then(m => m.OfertasComponent) },
  { path: 'compras', canActivate: [soloCliente], loadComponent: () => import('./pages/compras.component').then(m => m.ComprasComponent) },
  { path: 'suscripciones', canActivate: [soloCliente], loadComponent: () => import('./pages/suscripciones.component').then(m => m.SuscripcionesComponent) },
  { path: 'admin', canActivate: [soloAdmin], loadComponent: () => import('./pages/admin.component').then(m => m.AdminComponent) },
  { path: '', pathMatch: 'full', redirectTo: 'subastas' },
  { path: '**', redirectTo: 'subastas' }
];
