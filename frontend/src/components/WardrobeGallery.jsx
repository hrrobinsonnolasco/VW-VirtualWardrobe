import PrendaCard from './PrendaCard';

export default function WardrobeGallery({
  prendas,
  hasFilters = false,
  prendaEquipada,
  onEquip,
  onToggleEstado,
  onDelete,
  updatingId = null,
  deletingId = null,
}) {
  if (prendas.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center sm:py-16">
        <p className="text-4xl" aria-hidden="true">
          {hasFilters ? '🔍' : '👔'}
        </p>
        <p className="mt-4 font-medium text-slate-700">
          {hasFilters ? 'Sin resultados' : 'Tu armario está vacío'}
        </p>
        <p className="mt-1 max-w-xs text-sm text-slate-500">
          {hasFilters
            ? 'Prueba con otros filtros para ver más prendas.'
            : 'Pulsa el botón + para añadir tu primera prenda.'}
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
      {prendas.map((prenda) => (
        <PrendaCard
          key={prenda.id}
          prenda={prenda}
          prendaEquipada={prendaEquipada}
          onEquip={onEquip}
          onToggleEstado={onToggleEstado}
          onDelete={onDelete}
          isUpdating={updatingId === prenda.id}
          isDeleting={deletingId === prenda.id}
        />
      ))}
    </div>
  );
}
