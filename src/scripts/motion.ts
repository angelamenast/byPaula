/** Apariciones al hacer scroll (GSAP + ScrollTrigger). */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

export function initMotion() {
  if (document.documentElement.classList.contains('reduced')) return;
  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.batch('[data-reveal]', {
    start: 'top 88%',
    once: true,
    onEnter: (els) => gsap.to(els, { opacity: 1, y: 0, duration: 0.9, ease: 'expo.out', stagger: 0.08, overwrite: true }),
  });
  // Los títulos grandes entran con un ligero giro
  gsap.utils.toArray<HTMLElement>('.dt').forEach((el) => {
    gsap.from(el, { rotate: -2, yPercent: 12, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 90%', once: true } });
  });
}
