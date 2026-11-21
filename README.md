# AngularSPA (portal de clientes y de administración)

Solo presentación: toda decisión de negocio ocurre en SSO. Se despliega como archivos estáticos en 10.43.98.208.

```bash
npm install
npm run build        # genera dist/angular-spa/browser
# publicar esa carpeta con Tomcat (ROOT/) o cualquier servidor estático
```
- URL base del backend: `src/environments/environment.ts` (`apiBase`, por defecto NGINX en `https://10.43.98.199`).
- Enrutamiento por hash (`/#/subastas`), no requiere reglas de reescritura.
- Con certificado autofirmado de NGINX, abrir una vez `https://10.43.98.199` en el navegador y aceptar la excepción.
- El navegador llama directo a NGINX desde otro origen; SSO permite CORS (`sso.cors.origenes`).
- Clientes: 1012345678 / 1020304050 (`cliente123`) · Admin: 1111111111 (`admin123`).
