export const CATEGORIAS = ['Superior', 'Inferior', 'Calzado', 'Accesorio'];

export const ESTADOS = ['Limpia', 'Sucia', 'Desechada'];

export const ESTADO_STYLES = {
  Limpia: {
    badge: 'bg-emerald-100 text-emerald-800 ring-emerald-200',
    dot: 'bg-emerald-500',
    label: 'Limpia',
    card: 'border-emerald-200 bg-emerald-50/30',
  },
  Sucia: {
    badge: 'bg-red-100 text-red-800 ring-red-200',
    dot: 'bg-red-500',
    label: 'Sucia',
    card: 'border-red-200 bg-red-50/30',
  },
  Desechada: {
    badge: 'bg-slate-200 text-slate-600 ring-slate-300',
    dot: 'bg-slate-400',
    label: 'Desechada',
    card: 'border-slate-300 bg-slate-100/50 opacity-80',
  },
};

export const CATEGORIA_ICONS = {
  Superior: '👕',
  Inferior: '👖',
  Calzado: '👟',
  Accesorio: '🎒',
};
