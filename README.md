# mimo — landing de alfajores (Astro)

> "mimo" es un **nombre provisional**. Se cambia en un solo lugar: `src/data/site.ts`.

## Arrancar

```bash
npm install
npm run dev       # http://localhost:4321
npm run build     # genera /dist (estático)
npm run preview   # revisa el build
```

## Qué trae

| Sección | Qué hace |
|---|---|
| Portada | Alfajor 3D (Three.js). Se gira arrastrando, se inclina con el mouse y **se abre con el scroll** mostrando el arequipe. |
| 01 Nosotras | Quiénes somos: dos chicas, valores de la marca. |
| 02 Cajas & regalos | Catálogo. Las tarjetas se inclinan en 3D, la tapa se desliza al pasar el mouse y al hacer clic la caja **se expande** (View Transitions) y los alfajores saltan. Sabor, dedicatoria y cantidad. |
| 03 Cómo pedir | 3 pasos + preguntas frecuentes. |
| Extra (opcional) | Tablero con física para arrastrar alfajores a una caja. Es solo un juego; no hace falta para pedir. Para quitarlo, borra `<Playground />` en `LandingTemplate.astro`. |
| 04 Contacto | Datos de contacto + formulario que abre WhatsApp. |
| Mi pedido | Carrito flotante. Arma el mensaje completo (cajas, sabores, dedicatorias, total, entrega, fecha) y lo manda a WhatsApp. Sin backend. |

## Atomic Design

```
src/
├─ components/
│  ├─ atoms/       Button, Badge, Icon, Logo, Stamp, ChapterLabel, DisplayTitle, AlfajorTop, BoxArt
│  ├─ molecules/   ProductCard, QtyStepper, FlavorPicker, SectionHeader, StepCard, ContactItem, ValueItem, FaqItem, MemberCard
│  ├─ organisms/   Navbar, Hero, Marquee, About, Catalog, ProductDialog, CartDrawer, Playground, HowToOrder, Contact, Footer
│  └─ templates/   LandingTemplate (orden de las secciones)
├─ layouts/        BaseLayout (head, fuentes, SEO)
├─ pages/          index.astro
├─ data/           site.ts (marca y contacto) · products.ts (cajas y sabores) · art.ts
├─ scripts/        hero3d.ts · catalog.ts · cart.ts · playground.ts · motion.ts · qty.ts
└─ styles/         tokens.css (paleta, tipografía, espacios) · global.css
```

## Cambios típicos

- **Nombre, WhatsApp, Instagram, correo, horario:** `src/data/site.ts`. El WhatsApp va solo con números y el 57 adelante.
- **Cajas, precios, sabores:** `src/data/products.ts`.
- **Fotos reales:** cópialas a `public/fotos/` y en el producto agrega `photo: '/fotos/love-box.webp'`. La tarjeta usará la foto en vez de la ilustración.
- **Colores y tipografías:** `src/styles/tokens.css`.

## Paleta

| Token | Color | Uso |
|---|---|---|
| `--c-sky` | #C8DCEA | rayas, fondos |
| `--c-butter` | #F6EBC1 | rayas, fondos |
| `--c-wine` | #6B1730 | títulos, botones |
| `--c-cocoa` | #3A1E12 | texto |
| `--c-dulce` | #A8642A | acentos escritos a mano |
| `--c-blush` | #F4D3DA | acento rosado suave (contacto, Love Box) |

Estilo: soft / clean (tonos lechosos, bordes finos, sombras difusas, títulos en minúscula). Tipografías: Bodoni Moda ligera (títulos y números, cursiva solo como acento) y DM Sans (texto y logo).

## Publicar en Cloudflare Pages

Build command `npm run build`, output `dist`. Cambia `site` en `astro.config.mjs` por la URL final.

## Accesibilidad y rendimiento

- Respeta "reducir movimiento" del sistema: sin animaciones fuertes y el 3D queda quieto.
- El 3D se pausa cuando no está en pantalla. Si el navegador no tiene WebGL, muestra una ilustración.
- Los diálogos son `<dialog>` nativos (Esc cierra, foco atrapado). En el tablero, Enter mete el alfajor a la caja.
