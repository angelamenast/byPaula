/**
 * Datos de la marca. TODO lo que cambie (nombre, WhatsApp, redes)
 * se edita SOLO aquí y se refleja en toda la página.
 * Los datos de contacto son de ejemplo: reemplázalos por los reales.
 */
export const site = {
  name: 'mimo',
  nameShort: 'mimo',
  kicker: 'bakery de alfajores',
  tagline: 'Alfajores suaves, hechos a cuatro manos y empacados como un mimo.',
  city: 'Popayán, Colombia',
  whatsapp: '573001234567', // solo números, con indicativo 57
  whatsappLabel: '+57 300 123 4567',
  email: 'hola@mimobakery.co',
  instagram: 'mimo.bakery',
  tiktok: 'mimo.bakery',
  hours: 'Lun a sáb · 9:00 a. m. – 7:00 p. m.',
  leadTime: 'Pedidos con 48 h de anticipación',
  year: new Date().getFullYear(),
} as const;

export const nav = [
  { href: '#nosotras', label: 'Nosotras' },
  { href: '#catalogo', label: 'Cajas' },
  { href: '#pedir', label: 'Cómo pedir' },
  { href: '#contacto', label: 'Contacto' },
] as const;

/** Ruta a un archivo de /public respetando la base (necesario en GitHub Pages). */
export const asset = (path: string) =>
  `${import.meta.env.BASE_URL.replace(/\/$/, '')}/${path.replace(/^\//, '')}`;

export const waLink = (text: string) =>
  `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(text)}`;
