/**
 * Catálogo: inclinación 3D de las tarjetas, apertura animada del detalle
 * (View Transitions cuando el navegador las soporta) y "agregar al pedido".
 */
import type { Product } from '@data/products';
import { formatCOP, flavors } from '@data/products';
import { waLink } from '@data/site';
import { cart, toast } from './cart';
import { bindQty } from './qty';

const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

function tilt(card: HTMLElement) {
  const inner = card.querySelector<HTMLElement>('[data-tilt]');
  if (!inner || !fine || reduced) return;
  card.addEventListener('pointermove', (e) => {
    const r = inner.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    inner.style.setProperty('--ry', `${(x - 0.5) * 5}deg`);
    inner.style.setProperty('--rx', `${(0.5 - y) * 4}deg`);
    inner.style.setProperty('--mx', `${x * 100}%`);
    inner.style.setProperty('--my', `${y * 100}%`);
  });
  card.addEventListener('pointerleave', () => {
    inner.style.setProperty('--rx', '0deg');
    inner.style.setProperty('--ry', '0deg');
  });
}

export function initCatalog() {
  bindQty();
  const data: Product[] = JSON.parse(document.getElementById('products-data')?.textContent || '[]');
  const dlg = document.querySelector<HTMLDialogElement>('#product-dialog');
  if (!dlg) return;
  const $ = <T extends HTMLElement>(sel: string) => dlg.querySelector<T>(sel)!;
  const art = $('[data-pd-art]');
  const form = $<HTMLFormElement>('[data-pd-form]');
  const ded = $('[data-pd-dedication]');
  let current: Product | null = null;

  document.querySelectorAll<HTMLElement>('.pcard').forEach(tilt);

  const fill = (p: Product) => {
    current = p;
    $('[data-pd-tone]').dataset.tone = p.tone;
    art.replaceChildren((document.getElementById(`art-${p.id}`) as HTMLTemplateElement).content.cloneNode(true));
    $('[data-pd-name]').textContent = p.name;
    $('[data-pd-badge]').textContent = p.badge ?? '';
    $('[data-pd-price]').textContent = p.quote ? 'Precio según cantidad' : `${formatCOP(p.price)} · ${p.units} unidades`;
    $('[data-pd-desc]').textContent = p.description;
    $('[data-pd-includes]').innerHTML = p.includes.map((i) => `<li>${i}</li>`).join('');
    $('[data-pd-buyable]').hidden = !!p.quote;
    $('[data-pd-quote]').hidden = !p.quote;
    $<HTMLAnchorElement>('[data-pd-quote-link]').href = waLink(`¡Hola! Quiero cotizar alfajores para un evento (${p.name}). Somos aprox. ___ personas, la fecha es ___.`);
    ded.hidden = !p.dedication;
    form.reset();
    dlg.classList.remove('is-open');
  };

  const open = (id: string, from?: HTMLElement) => {
    const p = data.find((x) => x.id === id);
    if (!p) return;
    const cardArt = from?.querySelector<HTMLElement>('[data-art]');
    const show = () => { fill(p); dlg.showModal(); };
    if ((document as any).startViewTransition && cardArt && !reduced) {
      cardArt.style.viewTransitionName = 'box-morph';
      const vt = (document as any).startViewTransition(() => {
        cardArt.style.viewTransitionName = '';
        show();
        art.style.viewTransitionName = 'box-morph';
      });
      vt.finished.finally(() => { art.style.viewTransitionName = ''; requestAnimationFrame(() => dlg.classList.add('is-open')); });
    } else {
      show();
      requestAnimationFrame(() => requestAnimationFrame(() => dlg.classList.add('is-open')));
    }
  };

  document.addEventListener('click', (e) => {
    const btn = (e.target as HTMLElement).closest<HTMLElement>('[data-open-product]');
    if (btn) open(btn.dataset.openProduct!, btn);
  });
  // Otros módulos (ej. el tablero) pueden abrir una caja
  addEventListener('open-product', (e) => open((e as CustomEvent<string>).detail));

  dlg.addEventListener('click', (e) => {
    const t = e.target as HTMLElement;
    if (t === dlg || t.closest('[data-pd-close]')) dlg.close();
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!current || current.quote) return;
    const fd = new FormData(form);
    const fId = String(fd.get('flavor'));
    const flavorName = fId === 'mix' ? 'Mix de la casa' : flavors.find((f) => f.id === fId)?.name ?? fId;
    cart.add({
      id: current.id, name: current.name, flavor: flavorName,
      note: String(fd.get('note') || '').trim(), qty: Math.max(1, Number(fd.get('qty')) || 1), price: current.price,
    });
    toast(`¡${current.name} va para tu pedido!`);
    setTimeout(() => dlg.close(), 350);
  });
}
