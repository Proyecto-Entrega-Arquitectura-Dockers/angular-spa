import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../core/auth.service';
import { mensajeDeError } from '../core/auth.interceptor';

@Component({
  standalone: true,
  imports: [FormsModule],
  template: `
    <div class="tarjeta" style="max-width:420px;margin:40px auto">
      <h2>{{ admin ? 'Ingreso de administración' : 'Ingreso de clientes' }}</h2>
      <form (ngSubmit)="entrar()">
        <label for="cedula">Cédula</label>
        <input id="cedula" name="cedula" [(ngModel)]="cedula" autocomplete="username" required>
        <label for="password">Contraseña</label>
        <input id="password" name="password" type="password" [(ngModel)]="password" autocomplete="current-password" required>
        @if (error()) { <div class="error">{{ error() }}</div> }
        <div class="fila" style="margin-top:16px">
          <button type="submit" [disabled]="cargando()">Ingresar</button>
          <button type="button" class="sec" (click)="admin = !admin">
            {{ admin ? 'Soy cliente' : 'Soy administrador' }}
          </button>
        </div>
      </form>
    </div>
  `
})
export class LoginComponent {
  cedula = ''; password = ''; admin = false;
  error = signal(''); cargando = signal(false);

  constructor(private auth: AuthService, private router: Router) {}

  entrar() {
    this.error.set(''); this.cargando.set(true);
    this.auth.login(this.cedula.trim(), this.password, this.admin).subscribe({
      next: r => this.router.navigate([r.rol === 'ADMIN' ? '/admin' : '/subastas']),
      error: e => { this.cargando.set(false); this.error.set(e.status === 401 ? 'Cédula o contraseña incorrecta.' : mensajeDeError(e)); }
    });
  }
}
