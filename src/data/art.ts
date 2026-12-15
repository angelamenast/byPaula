/** Utilidades para las ilustraciones SVG (mientras no hay fotos). */
export const seeded = (seed: number) => () => {
  seed = (seed * 16807) % 2147483647;
  return (seed - 1) / 2147483646;
};

export const boxTones = {
  sky: { box: '#9fc2db', paper: '#e8f1f7', lid: '#bcd6e8', ribbon: '#6b1730', label: '#fbf5e9', ink: '#6b1730' },
  butter: { box: '#e6c95f', paper: '#fbf3d2', lid: '#f6e6a6', ribbon: '#6b1730', label: '#fbf5e9', ink: '#6b1730' },
  blush: { box: '#e3a1b2', paper: '#fbe9ee', lid: '#f3c6d1', ribbon: '#6b1730', label: '#fbf5e9', ink: '#6b1730' },
  wine: { box: '#4e0f22', paper: '#f3c6d1', lid: '#6b1730', ribbon: '#f6e6a6', label: '#f6e6a6', ink: '#6b1730' },
} as const;

export const gridFor = (units: number) => {
  if (units <= 4) return { cols: 2, rows: 2 };
  if (units <= 6) return { cols: 3, rows: 2 };
  if (units <= 9) return { cols: 3, rows: 3 };
  if (units <= 12) return { cols: 4, rows: 3 };
  return { cols: 6, rows: 4 };
};
