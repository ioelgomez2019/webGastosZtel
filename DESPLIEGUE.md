# Guía de despliegue — WebGastosZtel en Render.com (gratis)

Publica el sistema en internet con una URL pública. Render **sí ejecuta Node.js**
(GitHub Pages no puede — solo sirve archivos estáticos y este sistema necesita su servidor).

---

## ⚠️ Antes de empezar: seguridad

- **NUNCA** subas `credentials/sa.json` ni `.env` a GitHub. Ya están en `.gitignore`.
- Las credenciales de Google y los secretos van como **variables de entorno** en Render.
- Como la URL será pública, **cambia la contraseña del admin** por una fuerte.

---

## Paso 1 — Subir el código a GitHub (sin secretos)

```bash
cd J:/proyectos/WebGastosZtel
git init
git add .
git status          # verifica que NO aparezcan .env ni credentials/sa.json
git commit -m "WebGastosZtel"
```

Crea un repositorio en https://github.com/new y luego:

```bash
git remote add origin https://github.com/TU_USUARIO/webgastosztel.git
git branch -M main
git push -u origin main
```

> Confirma en GitHub que **no** se subieron `.env` ni la carpeta `credentials/`.

## Paso 2 — Preparar la credencial de Google en base64

Render no puede leer un archivo; le pasamos el JSON del Service Account como texto.
Genera la versión en base64 (una sola línea):

```bash
# En la terminal del proyecto (PowerShell):
[Convert]::ToBase64String([IO.File]::ReadAllBytes("credentials/sa.json"))
```

Copia TODO el texto que imprime (es largo). Lo pegarás en Render en el paso 4.

## Paso 3 — Crear el servicio en Render

1. Entra a https://render.com y regístrate (puedes usar tu cuenta de GitHub).
2. **New + → Web Service** → conecta tu repositorio de GitHub.
3. Render detectará el `render.yaml` (Blueprint). Acepta.
   - Si no lo usa, configura manualmente: Runtime **Node**, Build `npm install`,
     Start `node server.js`, Plan **Free**.

## Paso 4 — Configurar las variables de entorno

En el servicio → pestaña **Environment**, agrega:

| Variable | Valor |
|---|---|
| `GOOGLE_SERVICE_ACCOUNT_JSON` | el **base64** del paso 2 |
| `GOOGLE_SHEET_ID` | `1jMxCC470ljqeoypQEqhtVH-MnSdPTy9E07zU_NbE6us` |
| `GOOGLE_DRIVE_FOLDER_ID` | (tu folder, si usarás Drive) |
| `SEED_ADMIN_USERNAME` | el usuario admin que quieras |
| `SEED_ADMIN_PASSWORD` | **una contraseña fuerte** |

`JWT_SECRET`, `JWT_REFRESH_SECRET`, `PERSISTENCE=google` y `FILE_STORAGE` ya vienen del `render.yaml`.

## Paso 5 — Desplegar y probar

1. **Create / Deploy**. Render instala e inicia la app (1-2 min).
2. En los **Logs** debe aparecer: `Google Sheets conectado: "Gastos WwebZtel"`.
3. Abre la URL pública (ej. `https://webgastosztel.onrender.com`) e inicia sesión.

---

## Notas importantes del plan gratuito de Render

- **Se duerme tras ~15 min de inactividad.** La primera visita después tarda ~30-50 s
  en "despertar". Normal en el plan gratis.
- **Disco efímero:** con `PERSISTENCE=google` tus datos están a salvo en Google Sheets.
  Pero los **comprobantes locales (`FILE_STORAGE=local`) se borran** en cada redeploy/reinicio.

### Comprobantes que no se pierdan (recomendado en producción)
Como tienes Google Workspace, súbelos a Drive:
1. Crea una **Unidad compartida** (Shared Drive) y una carpeta dentro.
2. Agrega al Service Account (`webgastosztel-bot@...iam.gserviceaccount.com`) como
   **Administrador de contenido** de esa Unidad.
3. Pon el ID de la carpeta en `GOOGLE_DRIVE_FOLDER_ID` y cambia `FILE_STORAGE=google`.

---

## Alternativas a Render (también ejecutan Node.js)
- **Railway** (railway.app) — similar, con crédito mensual gratuito.
- **Fly.io** — un poco más técnico.
- **Cyclic / Koyeb** — otras opciones de capa gratuita.

Todas siguen la misma idea: build `npm install`, start `node server.js`, y las mismas
variables de entorno. GitHub Pages / Netlify / Vercel (estáticos) **no** sirven para el backend tal cual.
