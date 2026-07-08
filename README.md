# WebGastosZtel

Sistema empresarial (ERP) para **registrar, administrar, controlar y analizar los gastos
operativos de múltiples tiendas**. Backend Node.js/Express con arquitectura limpia, frontend
Bootstrap 5 estilo ERP (sidebar + navbar, tema claro/oscuro, responsive), gráficos con Chart.js,
tablas con DataTables y alertas con SweetAlert2.

La persistencia usa una **capa de abstracción** lista para Google Sheets/Drive, pero funcionando
por defecto con **almacenamiento local** (archivos JSON + carpeta de comprobantes), de modo que la
aplicación corre sin credenciales de Google.

---

## Requisitos

- Node.js 18 o superior.

## Instalación y arranque

```bash
npm install
cp .env.example .env      # en Windows: copy .env.example .env
npm start                 # o: npm run dev  (recarga con nodemon)
```

Abrir `http://localhost:3000`.

**Usuario administrador por defecto** (creado en el primer arranque):

- Usuario: `admin`
- Contraseña: `Admin123*`

> Cambia estos valores en `.env` (`SEED_ADMIN_*`) antes del primer arranque, o crea nuevos
> usuarios y desactiva el admin semilla desde el módulo de Usuarios.

---

## Módulos

| # | Módulo | Descripción |
|---|--------|-------------|
| 1 | Autenticación | Login con JWT, refresh token, logout |
| 2 | Usuarios | CRUD (solo administrador), hash de contraseñas |
| 3 | Roles | CRUD de roles; protege los roles del sistema |
| 4 | Categorías | CRUD de categorías de gasto |
| 5 | Tiendas | CRUD de tiendas |
| 6 | Registro de gastos | Alta/edición/baja con comprobante; reglas de propiedad por rol |
| 7 | Dashboard | Totales (día/semana/mes/año), distribuciones y tendencias |
| 8 | Reportes | Exportación a PDF, Excel, CSV e impresión |
| 9 | Auditoría | Traza de cada operación (quién, qué, cuándo, antes/después) |
| 10 | Configuración | Moneda, nombre de empresa, tema, paginación |
| 11 | Logs | Registros del sistema |
| 12 | Backup | Exportar/importar respaldo completo |

### Roles

- **Administrador:** acceso total (CRUD de usuarios/roles/categorías/tiendas, dashboard completo,
  reportes, auditoría, exportaciones, configuración, logs y backup).
- **Usuario:** registra gastos y **solo** ve/edita/elimina los suyos.

---

## Estructura del proyecto

```
config/          Configuración central y constantes
data/            Almacenamiento JSON (se genera en el primer arranque)
uploads/         Comprobantes subidos (mock de Google Drive)
backups/         Respaldos exportados
src/
  app.js         App Express (seguridad, estáticos, rutas, errores)
  seed.js        Datos semilla idempotentes
  routes/        Un router por módulo
  controllers/   Orquestan request → service → response
  services/      Lógica de negocio
  repositories/  Persistencia abstracta (interfaces + JSON + stubs Google + factory)
  middlewares/   auth, authorize, validate, upload, errores
  validators/    Reglas de express-validator
  utils/         jwt, password, logger, fileStore, dates, apiResponse, ApiError
public/          Frontend (login, shell SPA, core JS y módulos)
server.js        Punto de entrada
```

---

## Seguridad

- **JWT** (access + refresh) y **bcrypt** para contraseñas.
- **Helmet**, **CORS** y **rate limiting** (más estricto en login).
- Validación y sanitización con **express-validator** en el backend, más validación en el frontend.
- Manejo central de errores que no filtra el stack en producción.
- Subida de comprobantes con **Multer**: límite de tamaño y whitelist de tipos (JPG/PNG/WEBP/PDF).

---

## Conectar Google Sheets / Drive (opcional)

La app ya está diseñada para migrar sin tocar la lógica de negocio:

1. `npm install googleapis`
2. Crear un **Service Account** en Google Cloud, habilitar **Sheets API** y **Drive API**.
3. Compartir la hoja y la carpeta de Drive con el email del Service Account.
4. En `.env`:
   ```
   PERSISTENCE=google
   GOOGLE_SERVICE_ACCOUNT_JSON=./credentials/service-account.json
   GOOGLE_SHEET_ID=...
   GOOGLE_DRIVE_FOLDER_ID=...
   ```
5. Completar los métodos de `src/repositories/google/GoogleSheetsCrudRepository.js` y
   `src/repositories/google/GoogleDriveStorage.js` (las firmas y pasos están documentados en cada
   archivo). El `factory.js` los seleccionará automáticamente.

---

## Columnas del gasto (hoja de Google Sheets equivalente)

`ID · Fecha · Hora · ID Usuario · Usuario · Rol · Tienda · Categoría · Monto · Descripción ·
Observación · Estado · URL Comprobante · Fecha Creación · Fecha Modificación · Usuario Modificación`

---

## API (resumen)

Prefijo `/api`. Todas las respuestas siguen `{ success, message, data }`.

- `POST /auth/login`, `POST /auth/refresh`, `GET /auth/me`, `POST /auth/logout`
- `GET/POST/PUT/DELETE /users` · `/roles` · `/categories` · `/stores`
- `GET/POST/PUT/DELETE /expenses` (POST/PUT aceptan `multipart/form-data` con `comprobante`)
- `GET /dashboard/summary`
- `GET /reports/expenses?format=pdf|excel|csv`
- `GET /audit` · `GET /logs`
- `GET/PUT /config`
- `GET /backup/export` · `POST /backup/import`
