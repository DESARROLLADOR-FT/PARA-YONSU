# Entre infinitas galaxias, te volvería a elegir

Experiencia interactiva de cumpleaños hecha con React, Vite y React Three Fiber. Es una web estática y puede publicarse en GitHub Pages.

## Música

Copia el archivo de la canción que tienes permiso para usar en:

```text
public/audio/eclipsis.mp3
```

La reproducción comienza al iniciar el recorrido. Si el archivo todavía no está, los controles informarán que falta; el resto de la experiencia funciona igualmente.

## Desarrollo

Requiere Node.js 20.19+ o 22.12+ y pnpm.

```bash
pnpm install
pnpm dev
```

## Compilar

```bash
pnpm build
pnpm preview
```

El sitio compilado queda en `dist/`. Vite utiliza rutas relativas (`base: './'`) para que los recursos funcionen bajo la subruta de un repositorio de GitHub Pages.

## GitHub Pages

El workflow `.github/workflows/deploy.yml` compila y publica automáticamente al subir cambios a `main`. En el repositorio, selecciona **Settings → Pages → Build and deployment → GitHub Actions**. Después del primer despliegue, GitHub Pages publicará el sitio desde el artifact del workflow.
