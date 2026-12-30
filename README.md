# next-translate lab

Ejemplo autocontenido de internacionalización con **Next.js 16**, **App Router**, **Turbopack**, **React 19**, **TypeScript** y **next-translate 3**.

La aplicación es un laboratorio visual con cinco idiomas (`en`, `ca`, `es`, `ar`, `he`), rutas por locale, componentes de servidor y cliente, plurales CLDR, texto enriquecido, RTL, SEO multilingüe y pruebas de navegador.

## Stack

- Next.js `16.5.3`
- React y React DOM `19.3.1`
- TypeScript `7.1.2`
- next-translate `3.2.0`
- next-translate-plugin `3.2.0`
- Node.js `26.15.1`
- npm `12.2.3`
- Vitest, Testing Library, Playwright, Oxlint y Oxfmt

## Puesta en marcha

```bash
npm ci
npm run dev
```

Abre <http://127.0.0.1:3000>. La raíz redirige a `/en` o al idioma negociado mediante la cookie `NEXT_LOCALE` y `Accept-Language`.

Para producción:

```bash
npm run build
npm start
```

La variable opcional `NEXT_PUBLIC_SITE_URL` define la base absoluta de canonical, `hreflang`, sitemap y robots. Si no existe, se usa `http://localhost:3000`.

## Rutas

| Ruta                   | Contenido                                                  |
| ---------------------- | ---------------------------------------------------------- |
| `/`                    | Redirección al locale seleccionado                         |
| `/{locale}`            | Portada del laboratorio                                    |
| `/{locale}/playground` | Interpolación, plurales y `Trans` en un componente cliente |
| `/{locale}/guide`      | Guía práctica de instalación, rutas, SEO y RTL             |
| `/sitemap.xml`         | Las 15 combinaciones de ruta e idioma                      |
| `/robots.txt`          | Reglas básicas para crawlers                               |

Los locales no soportados y las rutas desconocidas devuelven una página `404` traducida.

## Arquitectura

- `src/proxy.ts`: negocia el locale, redirige rutas sin prefijo y persiste la cookie.
- `src/app/[lang]/layout.tsx`: valida el locale, define `<html lang dir>` y monta el shell.
- `src/app/[lang]/page.tsx`: portada renderizada en servidor.
- `src/app/[lang]/playground/page.tsx`: metadata y entrada al playground cliente.
- `src/app/[lang]/guide/page.tsx`: guía renderizada en servidor.
- `src/lib/i18n.ts`: helpers puros de locale, dirección, canonical, `hreflang` y sitemap.
- `locales/{locale}/{namespace}.json`: catálogos de traducción.
- `next-translate.d.ts`: tipado de namespaces y claves a partir del inglés.

### Namespaces

- `common`: navegación, selector de idioma, footer y errores.
- `home`: portada y metadata.
- `playground`: textos interactivos y metadata.
- `guide`: documentación visible y metadata.

Para añadir una clave, actualiza los cinco JSON del namespace. Las pruebas verifican paridad de claves, placeholders y valores no vacíos.

## Server y Client Components

Las páginas y layouts usan `createTranslation` en el servidor:

```tsx
const { t, lang } = await createTranslation("home");
```

El playground usa `useTranslation` dentro de un Client Component:

```tsx
"use client";

const { t, lang } = useTranslation("playground");
```

`Trans` se reserva para texto enriquecido con elementos React:

```tsx
<Trans i18nKey="playground:richText" components={[<strong />, <a href="/en/guide" />]} />
```

## RTL y SEO

`ar` y `he` usan `dir="rtl"`. Los estilos emplean propiedades lógicas (`margin-inline`, `padding-block`, `inset-inline`, etc.) para evitar duplicar reglas.

Cada página genera título, descripción, canonical, Open Graph y alternates `hreflang`. `x-default` apunta a la versión inglesa.

## Pruebas

```bash
npm test          # unitarias, catálogos y componentes
npm run typecheck # TypeScript estricto
npm run lint      # Oxlint
npm run format:check
npm run check     # formato + lint + tipos + pruebas + build
```

Para E2E, Playwright construye y levanta la aplicación en el puerto `3000`:

```bash
npm run test:e2e
```

Si ya existe un servidor externo:

```bash
PLAYWRIGHT_BASE_URL=http://127.0.0.1:3100 npm run test:e2e
```

La suite Chromium cubre redirecciones, negociación de idioma, las 15 rutas, cambio de idioma preservando query, hidratación, funcionamiento sin JavaScript, `404`, metadata, sitemap y overflow móvil en LTR/RTL.

## Limitaciones conocidas

`next-translate-plugin` documenta soporte para App Router y Turbopack, pero el proyecto mantiene incidencias abiertas de SSG y enrutado. En este ejemplo las páginas localizadas se renderizan dinámicamente en producción; el build y las pruebas E2E verifican explícitamente todas las rutas y locales.

No se incluye base de datos, autenticación, servicios externos, CI ni despliegue.
