/** Comportamiento de los QtyStepper (delegado, sirve para cualquiera). */
let bound = false;
export function bindQty() {
  if (bound) return;
  bound = true;
  document.addEventListener('click', (e) => {
    const btn = (e.target as HTMLElement).closest<HTMLButtonElement>('[data-qty-inc],[data-qty-dec]');
    if (!btn) return;
    const input = btn.closest('[data-qty]')?.querySelector<HTMLInputElement>('input');
    if (!input) return;
    const min = Number(input.min || 1), max = Number(input.max || 99);
    const next = Number(input.value || 0) + (btn.hasAttribute('data-qty-inc') ? 1 : -1);
    input.value = String(Math.min(max, Math.max(min, next)));
    input.dispatchEvent(new Event('change', { bubbles: true }));
  });
}
