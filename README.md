# Catálogo Oferttt (Diplomacia Inmobiliaria Oferttt)

Catálogo de casas para Gaby (Gabriel Marin). Es una web pública con buscador y filtros, más un panel `/admin` donde se publican, editan y quitan propiedades.

**Stack:** Astro 7 (SSR, Node) + React (solo el panel) · Supabase (BD, Storage y Auth) · Render (hosting).

## Arrancar en local

```bash
npm install
npm run dev        # http://localhost:4321
```

Las claves de Supabase están en `.env`. Son las **públicas** (publishable): la seguridad la ponen las políticas RLS, así que no pasa nada porque estén en el navegador.

## Estructura

```
src/
  lib/config.ts        ← nombre, teléfonos, WhatsApp, extras, provincias… (lo que más se toca)
  lib/pegarAnuncio.ts  ← lee un anuncio de WhatsApp y llena el formulario
  lib/comprimir.ts     ← compresión de fotos en el navegador (1600 px WebP + miniatura 520 px)
  lib/formato.ts       ← precios, slugs, enlaces de WhatsApp, limpieza de caracteres invisibles
  pages/index.astro            inicio (destacadas + recientes)
  pages/catalogo.astro         catálogo con filtros y paginación
  pages/casa/[ref]/[...slug]   detalle (galería, WhatsApp, llamar, compartir, similares)
  pages/contacto.astro
  pages/admin.astro            panel de Gaby (React)
  components/admin/*           login, lista, formulario y fotos
```

## Base de datos (Supabase, proyecto `web-nueva` → renombrar a `catalogo-gaby`)

- `casas`: la propiedad. `ref` es el número de referencia público y empieza en 1001.
- `fotos`: rutas en el bucket `fotos`, con orden. La primera foto es la portada.
- `admins`: quién puede escribir. Solo los usuarios que estén aquí pueden editar.
- El bucket `fotos` es público para leer y solo los admins pueden subir o borrar.
- `sumar_visita(ref)`: contador de visitas (una por navegador cada 12 h).

## Pasos pendientes (hacerlos una vez)

1. **Crear la cuenta de Gaby:** Supabase → Authentication → Users → *Add user* → correo y contraseña, con *Auto confirm* marcado.
2. **Darle permisos de admin:** en el SQL Editor:
   ```sql
   insert into public.admins (user_id)
   select id from auth.users where email = 'CORREO_DE_GABY';
   ```
3. **Cerrar el registro público:** Authentication → Sign In / Providers → Email → desactivar *Allow new users to sign up*.
4. **URL del sitio** (para el correo de "olvidé mi contraseña"): Authentication → URL Configuration → Site URL = la URL final, y añadir `https://TU-DOMINIO/admin` a Redirect URLs.
5. **Casa de ejemplo:** la Ref. 1001 (Guanabo) está cargada sin fotos para probar. Gaby puede editarla y subirle las fotos, o borrarla.

## Publicar en Render

Web Service conectado a este repo:
- **Build command:** `npm install && npm run build`
- **Start command:** `npm start`
- **Variable:** `SITE_URL` = URL pública (ej. `https://catalogo-oferttt.onrender.com`). Es la URL que sale en los enlaces compartidos por WhatsApp.

En el plan gratis el servicio se duerme a los 15 minutos sin visitas y la primera carga después tarda entre 30 y 60 segundos. Para que no se duerma: plan Starter o un ping cada 10 minutos (por ejemplo con cron-job.org).

## Fotos

Se comprimen **en el navegador antes de subir**: una foto de celular de 3–5 MB queda en unos 200–300 KB, más una miniatura de unos 45 KB. Si el navegador no sabe hacer WebP (Safari viejo), cae a JPEG. Con el plan gratis de Supabase (1 GB) caben miles de fotos.
