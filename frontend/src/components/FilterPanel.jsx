import { useState } from 'react';
import { CATEGORIAS, CATEGORIA_ICONS, ESTADOS, ESTADO_STYLES } from '../constants/prendas';

function FilterChip({ active, onClick, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`touch-target inline-flex items-center rounded-full px-3.5 py-2 text-sm font-medium transition active:scale-[0.98] ${
        active
          ? 'bg-slate-900 text-white shadow-sm'
          : 'bg-white text-slate-600 ring-1 ring-slate-200 active:bg-slate-50'
      }`}
    >
      {children}
    </button>
  );
}

export default function FilterPanel({ categoria, estado, onCategoriaChange, onEstadoChange }) {
  const activeCount = [categoria, estado].filter(Boolean).length;
  const [expanded, setExpanded] = useState(activeCount > 0);

  function clearFilters() {
    onCategoriaChange('');
    onEstadoChange('');
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <button
        type="button"
        onClick={() => setExpanded((prev) => !prev)}
        className="flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left md:hidden"
        aria-expanded={expanded}
      >
        <div>
          <p className="text-sm font-semibold text-slate-900">Filtros</p>
          <p className="text-xs text-slate-500">
            {activeCount > 0
              ? `${activeCount} activo${activeCount === 1 ? '' : 's'}`
              : 'Todas las categorías y estados'}
          </p>
        </div>
        <span
          className={`flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-slate-600 transition ${expanded ? 'rotate-180' : ''}`}
          aria-hidden="true"
        >
          ▼
        </span>
      </button>

      <div className={`space-y-4 p-4 ${expanded ? 'block' : 'hidden md:block'}`}>
        <div>
          <div className="mb-2 flex items-center justify-between">
            <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
              Categoría
            </p>
            {activeCount > 0 && (
              <button
                type="button"
                onClick={clearFilters}
                className="text-xs font-medium text-slate-500 underline-offset-2 active:text-slate-800 md:hidden"
              >
                Limpiar
              </button>
            )}
          </div>
          <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1 md:flex-wrap md:overflow-visible md:pb-0">
            <FilterChip active={!categoria} onClick={() => onCategoriaChange('')}>
              Todas
            </FilterChip>
            {CATEGORIAS.map((cat) => (
              <FilterChip
                key={cat}
                active={categoria === cat}
                onClick={() => onCategoriaChange(cat)}
              >
                <span aria-hidden="true">{CATEGORIA_ICONS[cat]} </span>
                {cat}
              </FilterChip>
            ))}
          </div>
        </div>

        <div>
          <p className="mb-2 text-xs font-medium uppercase tracking-wide text-slate-500">
            Estado
          </p>
          <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1 md:flex-wrap md:overflow-visible md:pb-0">
            <FilterChip active={!estado} onClick={() => onEstadoChange('')}>
              Todos
            </FilterChip>
            {ESTADOS.map((est) => {
              const style = ESTADO_STYLES[est];
              return (
                <FilterChip
                  key={est}
                  active={estado === est}
                  onClick={() => onEstadoChange(est)}
                >
                  <span
                    className={`mr-1 inline-block h-1.5 w-1.5 rounded-full ${style.dot}`}
                    aria-hidden="true"
                  />
                  {style.label}
                </FilterChip>
              );
            })}
          </div>
        </div>

        {activeCount > 0 && (
          <button
            type="button"
            onClick={clearFilters}
            className="hidden w-full rounded-xl border border-slate-200 py-2.5 text-sm font-medium text-slate-600 active:bg-slate-50 md:block"
          >
            Limpiar filtros
          </button>
        )}
      </div>
    </div>
  );
}
