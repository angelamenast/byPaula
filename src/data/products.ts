/**
 * Catálogo de cajas y regalos.
 * Precios y contenidos de EJEMPLO — ajústalos a los reales.
 * Cuando tengan fotos, agrega `photo: '/fotos/archivo.webp'` y la tarjeta
 * mostrará la foto en lugar de la ilustración.
 */
export type Flavor = {
  id: string;
  name: string;
  note: string;
  /** colores para la ilustración: galleta, relleno, cobertura */
  cookie: string;
  filling: string;
  coat?: string;
};

export const flavors: Flavor[] = [
  { id: 'clasico', name: 'Clásico de maicena', note: 'tapas de maicena + arequipe', cookie: '#f1d6a3', filling: '#a8642a' },
  { id: 'choco', name: 'Choco intenso', note: 'bañado en chocolate semiamargo', cookie: '#f1d6a3', filling: '#8a4a1f', coat: '#3a1e12' },
  { id: 'pink', name: 'Pink berry', note: 'baño de frutos rojos', cookie: '#f1d6a3', filling: '#a8642a', coat: '#f3c6d1' },
  { id: 'limon', name: 'Limón & azúcar', note: 'crema de limón', cookie: '#f6e6a6', filling: '#efd77c', coat: '#fffdf8' },
];

export type Product = {
  id: string;
  name: string;
  units: number;
  price: number;
  /** Solo cotización (ej. eventos): no se suma al carrito con precio */
  quote?: boolean;
  badge?: string;
  short: string;
  description: string;
  includes: string[];
  /** fondo de la tarjeta */
  tone: 'sky' | 'butter' | 'blush' | 'wine';
  /** permite escribir una dedicatoria */
  dedication?: boolean;
  photo?: string;
};

export const products: Product[] = [
  {
    id: 'lunita',
    name: 'Caja Lunita',
    units: 4,
    price: 18000,
    short: 'El antojo perfecto para dos.',
    description: 'Cuatro alfajores en una cajita que cabe en el bolso. Para darte un gusto o para dejarle una sorpresa a alguien.',
    includes: ['4 alfajores', 'Un sabor o mix', 'Sticker de la casa'],
    tone: 'sky',
  },
  {
    id: 'clasica',
    name: 'Caja Clásica',
    units: 6,
    price: 26000,
    badge: 'La más pedida',
    short: 'Media docena del sabor que elijas.',
    description: 'La que siempre vuelve. Seis alfajores recién hechos con papel de seda y cinta.',
    includes: ['6 alfajores', 'Papel de seda y cinta', 'Tarjeta con sabores'],
    tone: 'butter',
  },
  {
    id: 'love',
    name: 'Love Box',
    units: 9,
    price: 45000,
    badge: 'Para regalar',
    short: 'Nueve alfajores y una dedicatoria escrita a mano.',
    description: 'La caja que dice lo que no te atreves a decir. Mix de sabores, moño y una tarjeta escrita a mano por nosotras.',
    includes: ['9 alfajores en mix', 'Tarjeta escrita a mano', 'Moño de satín'],
    tone: 'blush',
    dedication: true,
  },
  {
    id: 'docena',
    name: 'Caja Docena',
    units: 12,
    price: 48000,
    short: 'Doce alfajores para compartir (o no).',
    description: 'Para la oficina, la familia o una tarde de series. Arma tu docena con los sabores que quieras.',
    includes: ['12 alfajores', 'Hasta 3 sabores', 'Caja rígida reutilizable'],
    tone: 'sky',
  },
  {
    id: 'cumple',
    name: 'Caja Cumple',
    units: 12,
    price: 55000,
    badge: 'Nueva',
    short: 'Docena + vela + topper de cumpleaños.',
    description: 'Una docena lista para soplar velas. Incluye topper con el nombre y una vela.',
    includes: ['12 alfajores en mix', 'Topper con nombre', 'Vela de cumpleaños'],
    tone: 'butter',
    dedication: true,
  },
  {
    id: 'eventos',
    name: 'Eventos & detalles',
    units: 24,
    price: 0,
    quote: true,
    short: 'Bodas, baby showers y empresas.',
    description: 'Cajitas individuales con tu logo o los colores de tu evento, desde 24 unidades. Cuéntanos la idea y te mandamos la cotización.',
    includes: ['Desde 24 unidades', 'Empaque personalizado', 'Etiquetas con tu logo'],
    tone: 'wine',
    dedication: true,
  },
];

export const formatCOP = (n: number) =>
  new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(n);
