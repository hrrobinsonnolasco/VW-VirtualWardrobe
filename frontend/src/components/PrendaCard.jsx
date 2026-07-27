import { CATEGORIA_ICONS, ESTADO_STYLES } from '../constants/prendas';
import {
  canEquipPrenda,
  getEquipSlotForCategoria,
  isPrendaEquipped,
} from '../constants/prendaEquipada';

export default function PrendaCard({
  prenda,
  prendaEquipada,
  onEquip,
  onToggleEstado,
  onDelete,
  isUpdating = false,
  isDeleting = false,
}) {
  const estadoStyle = ESTADO_STYLES[prenda.estado];
  const canToggle = prenda.estado !== 'Desechada';
  const isBusy = isUpdating || isDeleting;
  const equippable = canEquipPrenda(prenda);
  const equipped = isPrendaEquipped(prendaEquipada, prenda);
  const hasProbadorSlot = Boolean(getEquipSlotForCategoria(prenda.categoria));
  const toggleLabel =
    prenda.estado === 'Limpia'
      ? 'Marcar como sucia'
      : prenda.estado === 'Sucia'
        ? 'Marcar como limpia'
        : 'No disponible';

  return (
    <article
      className={`flex flex-col overflow-hidden rounded-2xl border shadow-sm ${estadoStyle.card}`}
    >
      <div className="relative aspect-[4/5] overflow-hidden bg-slate-100 sm:aspect-square">
        <img
          src={prenda.url_imagen}
          alt={prenda.nombre}
          loading="lazy"
          className="h-full w-full object-cover"
        />
        <span
          className={`absolute left-2 top-2 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium ring-1 ring-inset sm:left-3 sm:top-3 sm:px-2.5 sm:py-1 sm:text-xs ${estadoStyle.badge}`}
        >
          <span className={`h-1.5 w-1.5 rounded-full ${estadoStyle.dot}`} />
          {estadoStyle.label}
        </span>
        <span
          className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-base shadow-sm backdrop-blur sm:right-3 sm:top-3 sm:h-9 sm:w-9 sm:text-lg"
          aria-hidden="true"
        >
          {CATEGORIA_ICONS[prenda.categoria]}
        </span>
      </div>

      <div className="flex flex-1 flex-col gap-2 p-3 sm:gap-3 sm:p-4">
        <div>
          <h3 className="line-clamp-2 text-sm font-semibold leading-snug text-slate-900 sm:text-base">
            {prenda.nombre}
          </h3>
          <p className="mt-0.5 text-xs text-slate-500 sm:text-sm">{prenda.categoria}</p>
        </div>

        {hasProbadorSlot && (
          <button
            type="button"
            onClick={() => onEquip(prenda)}
            disabled={!equippable || isBusy}
            title={
              !equippable
                ? 'Solo las prendas limpias se pueden probar en el maniquí'
                : equipped
                  ? 'Equipada en el probador'
                  : 'Probar en el probador'
            }
            className={`touch-target inline-flex w-full items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40 sm:text-sm ${
              equipped
                ? 'bg-slate-900 text-white ring-1 ring-slate-900'
                : equippable
                  ? 'bg-slate-800 text-white ring-1 ring-slate-800 active:bg-slate-700'
                  : 'bg-slate-200 text-slate-500 ring-1 ring-slate-200'
            }`}
          >
            <span aria-hidden="true">{equipped ? '✓' : '👕'}</span>
            {equipped ? 'Equipada' : 'Probar'}
          </button>
        )}

        <div className="mt-auto flex gap-2">
          {canToggle && (
            <button
              type="button"
              onClick={() => onToggleEstado(prenda)}
              disabled={isBusy}
              aria-label={toggleLabel}
              className={`touch-target inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl px-2 py-2 text-xs font-medium transition active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 sm:text-sm ${
                prenda.estado === 'Limpia'
                  ? 'bg-white text-red-700 ring-1 ring-red-200 active:bg-red-50'
                  : 'bg-white text-emerald-700 ring-1 ring-emerald-200 active:bg-emerald-50'
              }`}
            >
              <span aria-hidden="true">{prenda.estado === 'Limpia' ? '🧺' : '✨'}</span>
              <span className="truncate">
                {isUpdating
                  ? '…'
                  : prenda.estado === 'Limpia'
                    ? 'Sucia'
                    : 'Limpia'}
              </span>
            </button>
          )}

          <button
            type="button"
            onClick={() => onDelete(prenda)}
            disabled={isBusy}
            aria-label={`Eliminar ${prenda.nombre}`}
            className="touch-target inline-flex shrink-0 items-center justify-center rounded-xl bg-white px-3 text-red-600 ring-1 ring-red-200 transition active:scale-[0.98] active:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <span aria-hidden="true" className="text-base">
              {isDeleting ? '…' : '🗑️'}
            </span>
          </button>
        </div>
      </div>
    </article>
  );
}
