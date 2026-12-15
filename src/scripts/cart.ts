/**
 * Pedido (carrito) sin backend: vive en el navegador y se envía como
 * mensaje de WhatsApp ya escrito.
 */
import { site, waLink } from '@data/site';
import { formatCOP } from '@data/products';

export type CartItem = { key: string; id: string; name: string; flavor: string; note: string; qty: number; price: number };

const KEY = 'mimo-cart-v1';
let items: CartItem[] = [];
const listeners = new Set<() => void>();

const load = () => {
  try { items = JSON.parse(localStorage.getItem(KEY) || '[]'); } catch { items = []; }
};
const save = () => {
  try { localStorage.setItem(KEY, JSON.stringify(items)); } catch { /* modo privado: solo en memoria */ }
  listeners.forEach((fn) => fn());
};

export const cart = {
  get items() { return items; },
  get count() { return items.reduce((n, i) => n + i.qty, 0); },
  get total() { return items.reduce((n, i) => n + i.qty * i.price, 0); },
  add(item: Omit<CartItem, 'key'>) {
    const key = `${item.id}|${item.flavor}|${item.note}`;
    const found = items.find((i) => i.key === key);
    if (found) found.qty += item.qty; else items.push({ ...item, key });
    save();
  },
  setQty(key: string, qty: number) {
    items = qty <= 0 ? items.filter((i) => i.key !== key) : items.map((i) => (i.key === key ? { ...i, qty } : i));
    save();
  },
  clear() { items = []; save(); },
  subscribe(fn: () => void) { listeners.add(fn); return () => listeners.delete(fn); },
};
load();

export function toast(msg: string) {
  const el = document.querySelector<HTMLElement>('[data-toast]');
  if (!el) return;
  el.textContent = msg;
  el.classList.add('is-on');
  clearTimeout((el as any)._t);
  (el as any)._t = setTimeout(() => el.classList.remove('is-on'), 2200);
}

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

function buildMessage(form: FormData) {
  const lines = [`¡Hola ${site.name}! Quiero hacer este pedido:`, ''];
  for (const i of items) {
    lines.push(`• ${i.qty} × ${i.name} (${i.flavor}) — ${formatCOP(i.qty * i.price)}`);
    if (i.note) lines.push(`   Dedicatoria: "${i.note}"`);
  }
  lines.push('', `Total: ${formatCOP(cart.total)} (+ domicilio)`, '');
  lines.push(`Nombre: ${form.get('name')}`);
  const delivery = String(form.get('delivery'));
  lines.push(`Entrega: ${delivery}${delivery === 'Domicilio' && form.get('address') ? ` — ${form.get('address')}` : ''}`);
  lines.push(`Fecha: ${form.get('date')}`);
  if (form.get('notes')) lines.push(`Notas: ${form.get('notes')}`);
  return lines.join('\n');
}

export function initCartUI() {
  const dlg = document.querySelector<HTMLDialogElement>('#cart');
  if (!dlg) return;
  const list = dlg.querySelector<HTMLElement>('[data-cart-list]')!;
  const totalEl = dlg.querySelector<HTMLElement>('[data-cart-total]')!;
  const countEl = document.querySelector<HTMLElement>('[data-cart-count]')!;
  const fab = document.querySelector<HTMLElement>('[data-cart-open]')!;
  const form = dlg.querySelector<HTMLFormElement>('[data-cart-form]')!;
  const address = form.querySelector<HTMLElement>('[data-address]')!;
  const date = form.querySelector<HTMLInputElement>('input[name="date"]')!;

  // Fecha mínima: 2 días después de hoy (tiempo de preparación)
  const d = new Date(); d.setDate(d.getDate() + 2);
  date.min = d.toISOString().slice(0, 10);

  const render = () => {
    countEl.textContent = String(cart.count);
    totalEl.textContent = formatCOP(cart.total);
    dlg.classList.toggle('is-empty', cart.count === 0);
    list.innerHTML = cart.items.map((i) => `
      <li>
        <span class="ci-name">${esc(i.name)}</span>
        <span class="ci-price">${formatCOP(i.qty * i.price)}</span>
        <span class="ci-meta">${esc(i.flavor)}${i.note ? ` · “${esc(i.note)}”` : ''}</span>
        <span class="ci-actions">
          <button type="button" data-k="${esc(i.key)}" data-d="-1" aria-label="Quitar uno">–</button>
          <strong>${i.qty}</strong>
          <button type="button" data-k="${esc(i.key)}" data-d="1" aria-label="Agregar uno">+</button>
        </span>
      </li>`).join('');
  };
  cart.subscribe(() => {
    render();
    fab.classList.remove('is-bump'); void fab.offsetWidth; fab.classList.add('is-bump');
  });
  render();

  list.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLButtonElement>('button[data-k]');
    if (!b) return;
    const it = cart.items.find((i) => i.key === b.dataset.k);
    if (it) cart.setQty(it.key, it.qty + Number(b.dataset.d));
  });

  fab.addEventListener('click', () => dlg.showModal());
  dlg.addEventListener('click', (e) => {
    const t = e.target as HTMLElement;
    if (t === dlg || t.closest('[data-cart-close]')) dlg.close();
  });
  form.addEventListener('change', () => {
    address.hidden = new FormData(form).get('delivery') !== 'Domicilio';
  });
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!cart.count) return;
    window.open(waLink(buildMessage(new FormData(form))), '_blank', 'noopener');
  });
}
