import OutfitCard from './OutfitCard';

export default function OutfitsPanel({
  outfits,
  loading,
  error,
  onApply,
  applyingId,
}) {
  if (loading) {
    return (
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-1 xl:grid-cols-2">
        {[1, 2].map((i) => (
          <div
            key={i}
            className="animate-pulse overflow-hidden rounded-2xl border border-slate-200 bg-white"
          >
            <div className="aspect-[3/1] bg-slate-200" />
            <div className="space-y-2 p-4">
              <div className="h-4 rounded bg-slate-200" />
              <div className="h-9 rounded-xl bg-slate-100" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
        {error}
      </div>
    );
  }

  if (outfits.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-10 text-center">
        <p className="text-sm font-medium text-slate-700">Aún no tienes outfits guardados</p>
        <p className="mt-1 text-xs text-slate-500 sm:text-sm">
          Equipa prendas en el probador y pulsa &quot;Guardar outfit&quot; para crear tu primera
          combinación favorita.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-1 xl:grid-cols-2">
      {outfits.map((outfit) => (
        <OutfitCard
          key={outfit.id}
          outfit={outfit}
          onApply={onApply}
          isApplying={applyingId === outfit.id}
        />
      ))}
    </div>
  );
}
