import { useCallback, useEffect, useState } from 'react';
import AddPrendaModal from './components/AddPrendaModal';
import ConfirmSheet from './components/ConfirmSheet';
import FilterPanel from './components/FilterPanel';
import OutfitsPanel from './components/OutfitsPanel';
import SaveOutfitModal from './components/SaveOutfitModal';
import WardrobeGallery from './components/WardrobeGallery';
import ProbadorPanel from './components/probador/ProbadorPanel';
import {
  PRENDA_EQUIPADA_INITIAL,
  canEquipPrenda,
  countPrendasEquipadas,
  equipPrenda,
  getEquippedPrendaIds,
  prendaEquipadaFromOutfit,
  syncPrendaEquipadaWithInventario,
  unequipPrendaById,
} from './constants/prendaEquipada';
import { ESTADO_STYLES } from './constants/prendas';
import { deletePrenda, fetchPrendas, updatePrendaEstado } from './services/prendasApi';
import { fetchOutfits } from './services/outfitsApi';

function App() {
  const [prendas, setPrendas] = useState([]);
  const [resumen, setResumen] = useState([]);
  const [categoria, setCategoria] = useState('');
  const [estado, setEstado] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [updatingId, setUpdatingId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [prendaToDelete, setPrendaToDelete] = useState(null);
  const [deleteError, setDeleteError] = useState(null);
  const [actionError, setActionError] = useState(null);
  const [prendaEquipada, setPrendaEquipada] = useState(PRENDA_EQUIPADA_INITIAL);
  const [outfits, setOutfits] = useState([]);
  const [outfitsLoading, setOutfitsLoading] = useState(true);
  const [outfitsError, setOutfitsError] = useState(null);
  const [saveOutfitOpen, setSaveOutfitOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('armario');
  const [applyingOutfitId, setApplyingOutfitId] = useState(null);

  const hasFilters = Boolean(categoria || estado);
  const canSaveOutfit = countPrendasEquipadas(prendaEquipada) > 0;
  const equippedPrendaIds = getEquippedPrendaIds(prendaEquipada);

  const matchesFilters = useCallback(
    (prenda) =>
      (!categoria || prenda.categoria === categoria) &&
      (!estado || prenda.estado === estado),
    [categoria, estado],
  );

  const applyPrendaUpdate = useCallback(
    (updatedPrenda) => {
      setPrendas((prev) => {
        if (!matchesFilters(updatedPrenda)) {
          return prev.filter((p) => p.id !== updatedPrenda.id);
        }
        const exists = prev.some((p) => p.id === updatedPrenda.id);
        if (exists) {
          return prev.map((p) => (p.id === updatedPrenda.id ? updatedPrenda : p));
        }
        return [updatedPrenda, ...prev];
      });

      setResumen((prev) => {
        const exists = prev.some((p) => p.id === updatedPrenda.id);
        if (exists) {
          return prev.map((p) => (p.id === updatedPrenda.id ? updatedPrenda : p));
        }
        return [updatedPrenda, ...prev];
      });
    },
    [matchesFilters],
  );

  const removePrenda = useCallback((id) => {
    setPrendas((prev) => prev.filter((p) => p.id !== id));
    setResumen((prev) => prev.filter((p) => p.id !== id));
  }, []);

  const loadResumen = useCallback(async () => {
    try {
      const data = await fetchPrendas();
      setResumen(data);
    } catch {
      setResumen([]);
    }
  }, []);

  const loadOutfits = useCallback(async () => {
    setOutfitsLoading(true);
    setOutfitsError(null);
    try {
      const data = await fetchOutfits();
      setOutfits(data);
    } catch (err) {
      setOutfitsError(err.message);
      setOutfits([]);
    } finally {
      setOutfitsLoading(false);
    }
  }, []);

  const loadPrendas = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchPrendas({ categoria, estado });
      setPrendas(data);
    } catch (err) {
      setError(err.message);
      setPrendas([]);
    } finally {
      setLoading(false);
    }
  }, [categoria, estado]);

  useEffect(() => {
    loadPrendas();
  }, [loadPrendas]);

  useEffect(() => {
    loadResumen();
    loadOutfits();
  }, [loadResumen, loadOutfits]);

  useEffect(() => {
    setPrendaEquipada((prev) => syncPrendaEquipadaWithInventario(prev, resumen));
  }, [resumen]);

  async function handlePrendaCreated() {
    await Promise.all([loadPrendas(), loadResumen(), loadOutfits()]);
  }

  async function handleToggleEstado(prenda) {
    if (prenda.estado === 'Desechada') return;

    const nextEstado = prenda.estado === 'Limpia' ? 'Sucia' : 'Limpia';
    const previousPrenda = prenda;

    setActionError(null);
    setUpdatingId(prenda.id);
    applyPrendaUpdate({ ...prenda, estado: nextEstado });

    if (nextEstado === 'Sucia') {
      setPrendaEquipada((prev) => unequipPrendaById(prev, prenda.id));
    }

    try {
      const updated = await updatePrendaEstado(prenda.id, nextEstado);
      applyPrendaUpdate(updated);
      await loadOutfits();
    } catch (err) {
      applyPrendaUpdate(previousPrenda);
      if (nextEstado === 'Sucia' && canEquipPrenda(previousPrenda)) {
        setPrendaEquipada((prev) => equipPrenda(prev, previousPrenda));
      }
      setActionError(err.message);
    } finally {
      setUpdatingId(null);
    }
  }

  function handleDeleteRequest(prenda) {
    setDeleteError(null);
    setPrendaToDelete(prenda);
  }

  function handleDeleteCancel() {
    if (!deletingId) {
      setPrendaToDelete(null);
      setDeleteError(null);
    }
  }

  async function handleDeleteConfirm() {
    if (!prendaToDelete) return;

    const { id } = prendaToDelete;
    setDeletingId(id);
    setDeleteError(null);

    try {
      await deletePrenda(id);
      removePrenda(id);
      setPrendaEquipada((prev) => {
        const next = { ...prev };
        for (const slot of Object.keys(next)) {
          if (next[slot]?.id === id) next[slot] = null;
        }
        return next;
      });
      setPrendaToDelete(null);
      await loadOutfits();
    } catch (err) {
      setDeleteError(err.message);
    } finally {
      setDeletingId(null);
    }
  }

  function handleEquipPrenda(prenda) {
    if (!canEquipPrenda(prenda)) {
      setActionError('Solo puedes probar prendas limpias de categoría Superior, Inferior o Calzado.');
      return;
    }
    setActionError(null);
    setPrendaEquipada((prev) => equipPrenda(prev, prenda));
  }

  function handleApplyOutfit(outfit) {
    if (!outfit.disponible) return;
    setActionError(null);
    setApplyingOutfitId(outfit.id);
    setPrendaEquipada(prendaEquipadaFromOutfit(outfit.prendas));
    setApplyingOutfitId(null);
  }

  async function handleOutfitSaved() {
    await loadOutfits();
    setActiveTab('outfits');
  }

  const conteoPorEstado = resumen.reduce((acc, prenda) => {
    acc[prenda.estado] = (acc[prenda.estado] || 0) + 1;
    return acc;
  }, {});

  return (
    <div className="min-h-screen bg-slate-50 pb-24 text-slate-900 md:pb-8">
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur safe-top">
        <div className="mx-auto max-w-7xl px-4 py-3 sm:px-6 sm:py-4 lg:px-8">
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <h1 className="truncate text-xl font-semibold tracking-tight sm:text-2xl">
                Armario Virtual
              </h1>
              <p className="mt-0.5 text-xs text-slate-500 sm:text-sm">
                {resumen.length} prenda{resumen.length === 1 ? '' : 's'}
              </p>
            </div>

            <button
              type="button"
              onClick={() => setModalOpen(true)}
              className="hidden min-h-11 rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white shadow-sm active:bg-slate-800 md:inline-flex md:items-center"
            >
              + Añadir prenda
            </button>
          </div>

          <div className="mt-3 flex gap-2 overflow-x-auto pb-0.5">
            {Object.entries(ESTADO_STYLES).map(([est, style]) => (
              <span
                key={est}
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium ring-1 ring-inset sm:px-3 sm:text-xs ${style.badge}`}
              >
                <span className={`h-1.5 w-1.5 rounded-full ${style.dot}`} />
                {style.label}
                <span className="opacity-70">({conteoPorEstado[est] || 0})</span>
              </span>
            ))}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-4 sm:px-6 sm:py-6 lg:px-8">
        <div className="flex flex-col gap-4 lg:grid lg:grid-cols-[minmax(280px,2fr)_minmax(0,3fr)] lg:items-start lg:gap-6">
          <section
            aria-label="Probador"
            className="shrink-0 lg:sticky lg:top-[7.5rem]"
          >
            <ProbadorPanel
              prendaEquipada={prendaEquipada}
              canSaveOutfit={canSaveOutfit}
              onSaveOutfit={() => setSaveOutfitOpen(true)}
            />
          </section>

          <div className="min-w-0 space-y-4 sm:space-y-6">
            <div className="flex gap-2 rounded-xl bg-slate-100 p-1">
              <button
                type="button"
                onClick={() => setActiveTab('armario')}
                className={`min-h-10 flex-1 rounded-lg px-3 py-2 text-sm font-semibold transition ${
                  activeTab === 'armario'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 active:text-slate-900'
                }`}
              >
                Mi armario
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('outfits')}
                className={`min-h-10 flex-1 rounded-lg px-3 py-2 text-sm font-semibold transition ${
                  activeTab === 'outfits'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 active:text-slate-900'
                }`}
              >
                Mis Outfits Favoritos
              </button>
            </div>

            {activeTab === 'armario' && (
              <>
            <FilterPanel
              categoria={categoria}
              estado={estado}
              onCategoriaChange={setCategoria}
              onEstadoChange={setEstado}
            />

            <section aria-labelledby="galeria-titulo">
              <div className="mb-4">
                <h2 id="galeria-titulo" className="text-base font-semibold text-slate-800 sm:text-lg">
                  Mi armario
                </h2>
                <p className="text-xs text-slate-500 sm:text-sm">
                  {hasFilters
                    ? `${prendas.length} prenda${prendas.length === 1 ? '' : 's'} con los filtros actuales`
                    : 'Todas tus prendas'}
                </p>
              </div>

              {loading && (
                <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-2 xl:grid-cols-3">
                  {[1, 2, 3, 4].map((i) => (
                    <div
                      key={i}
                      className="animate-pulse overflow-hidden rounded-2xl border border-slate-200 bg-white"
                    >
                      <div className="aspect-[4/5] bg-slate-200 sm:aspect-square" />
                      <div className="space-y-2 p-3">
                        <div className="h-4 rounded bg-slate-200" />
                        <div className="h-8 rounded-xl bg-slate-100" />
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {error && (
                <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                  {error}
                  <span className="mt-1 block text-red-600/80">
                    Asegúrate de que el backend esté corriendo en el puerto 3001.
                  </span>
                </div>
              )}

              {actionError && (
                <div className="mb-4 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                  {actionError}
                </div>
              )}

              {!loading && !error && (
                <WardrobeGallery
                  prendas={prendas}
                  hasFilters={hasFilters}
                  prendaEquipada={prendaEquipada}
                  onEquip={handleEquipPrenda}
                  onToggleEstado={handleToggleEstado}
                  onDelete={handleDeleteRequest}
                  updatingId={updatingId}
                  deletingId={deletingId}
                />
              )}
            </section>
              </>
            )}

            {activeTab === 'outfits' && (
              <section aria-labelledby="outfits-titulo">
                <div className="mb-4">
                  <h2 id="outfits-titulo" className="text-base font-semibold text-slate-800 sm:text-lg">
                    Mis Outfits Favoritos
                  </h2>
                  <p className="text-xs text-slate-500 sm:text-sm">
                    {outfits.length} outfit{outfits.length === 1 ? '' : 's'} guardado
                    {outfits.length === 1 ? '' : 's'}
                  </p>
                </div>

                {actionError && (
                  <div className="mb-4 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                    {actionError}
                  </div>
                )}

                <OutfitsPanel
                  outfits={outfits}
                  loading={outfitsLoading}
                  error={outfitsError}
                  onApply={handleApplyOutfit}
                  applyingId={applyingOutfitId}
                />
              </section>
            )}
          </div>
        </div>
      </main>

      <button
        type="button"
        onClick={() => setModalOpen(true)}
        aria-label="Añadir prenda"
        className="fixed bottom-6 right-5 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-slate-900 text-2xl font-light text-white shadow-lg active:scale-95 active:bg-slate-800 md:hidden safe-bottom"
      >
        +
      </button>

      <AddPrendaModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onCreated={handlePrendaCreated}
      />

      <SaveOutfitModal
        open={saveOutfitOpen}
        onClose={() => setSaveOutfitOpen(false)}
        onSaved={handleOutfitSaved}
        prendaIds={equippedPrendaIds}
      />

      <ConfirmSheet
        open={Boolean(prendaToDelete)}
        title="Eliminar prenda"
        message={
          prendaToDelete
            ? `¿Seguro que quieres eliminar "${prendaToDelete.nombre}"? Se quitará también de cualquier outfit donde aparezca.`
            : ''
        }
        error={deleteError}
        confirmLabel="Eliminar"
        cancelLabel="Cancelar"
        destructive
        loading={Boolean(deletingId)}
        onConfirm={handleDeleteConfirm}
        onCancel={handleDeleteCancel}
      />
    </div>
  );
}

export default App;
