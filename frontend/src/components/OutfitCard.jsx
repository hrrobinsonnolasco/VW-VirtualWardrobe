import { CATEGORIA_ICONS } from '../constants/prendas';

export default function OutfitCard({ outfit, onApply, isApplying = false }) {
  const unavailable = !outfit.disponible;

  return (
    <article
      className={`flex flex-col overflow-hidden rounded-2xl border shadow-sm ${
        unavailable
          ? 'border-slate-200 bg-slate-100 opacity-70'
          : 'border-slate-200 bg-white'
      }`}
    >
      <div className="grid grid-cols-3 gap-0.5 bg-slate-100 p-0.5">
        {outfit.prendas.slice(0, 3).map((prenda) => (
          <div key={prenda.id} className="relative aspect-square overflow-hidden bg-slate-200">
            <img
              src={prenda.url_imagen}
              alt={prenda.nombre}
              loading="lazy"
              className="h-full w-full object-cover"
            />
            <span
              className="absolute bottom-1 right-1 flex h-6 w-6 items-center justify-center rounded-full bg-white/90 text-xs shadow-sm"
              aria-hidden="true"
            >
              {CATEGORIA_ICONS[prenda.categoria]}
            </span>
          </div>
        ))}
        {outfit.prendas.length === 0 && (
          <div className="col-span-3 flex aspect-[3/1] items-center justify-center text-xs text-slate-400">
            Sin prendas
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-2 p-3 sm:p-4">
        <div>
          <h3 className="line-clamp-2 text-sm font-semibold text-slate-900 sm:text-base">
            {outfit.nombre}
          </h3>
          <p className="mt-0.5 text-xs text-slate-500">
            {outfit.prendas.length} prenda{outfit.prendas.length === 1 ? '' : 's'}
          </p>
        </div>

        {unavailable && (
          <span className="inline-flex w-fit items-center rounded-full bg-red-100 px-2.5 py-1 text-[11px] font-semibold text-red-700 ring-1 ring-inset ring-red-200 sm:text-xs">
            Prendas en lavandería
          </span>
        )}

        <button
          type="button"
          onClick={() => onApply(outfit)}
          disabled={unavailable || isApplying}
          title={
            unavailable
              ? 'Una o más prendas están sucias o desechadas'
              : 'Aplicar outfit al maniquí'
          }
          className="touch-target mt-auto inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-slate-800 px-3 py-2 text-xs font-semibold text-white ring-1 ring-slate-800 transition active:scale-[0.98] active:bg-slate-700 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500 disabled:ring-slate-200 sm:text-sm"
        >
          {isApplying ? 'Aplicando…' : 'Aplicar al maniquí'}
        </button>
      </div>
    </article>
  );
}
