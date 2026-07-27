import { useEffect, useState } from 'react';
import { createOutfit } from '../services/outfitsApi';

export default function SaveOutfitModal({ open, onClose, onSaved, prendaIds }) {
  const [nombre, setNombre] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (open) {
      setNombre('');
      setError(null);
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      const outfit = await createOutfit({ nombre, prendaIds });
      onSaved(outfit);
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center sm:items-center"
      role="dialog"
      aria-modal="true"
      aria-labelledby="save-outfit-title"
    >
      <button
        type="button"
        className="absolute inset-0 bg-slate-900/50"
        aria-label="Cerrar modal"
        onClick={onClose}
      />

      <div className="relative w-full max-w-md rounded-t-2xl bg-white shadow-xl sm:rounded-2xl safe-bottom">
        <div className="border-b border-slate-200 px-5 py-4 sm:px-6">
          <h2 id="save-outfit-title" className="text-lg font-semibold text-slate-900">
            Guardar outfit
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Guarda la combinación actual del probador en tus favoritos.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 px-5 py-4 sm:px-6 sm:py-5">
          <div>
            <label htmlFor="outfit-nombre" className="mb-1.5 block text-sm font-medium text-slate-700">
              Nombre del outfit
            </label>
            <input
              id="outfit-nombre"
              type="text"
              required
              value={nombre}
              onChange={(e) => {
                setNombre(e.target.value);
                setError(null);
              }}
              placeholder='Ej. "Outfit de Verano"'
              className="w-full rounded-xl border border-slate-300 px-3 py-3 text-base outline-none focus:border-slate-500 focus:ring-2 focus:ring-slate-200 sm:py-2 sm:text-sm"
            />
          </div>

          <p className="text-xs text-slate-500">
            {prendaIds.length} prenda{prendaIds.length === 1 ? '' : 's'} equipada
            {prendaIds.length === 1 ? '' : 's'} en el maniquí.
          </p>

          {error && (
            <p className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
              {error}
            </p>
          )}

          <div className="flex flex-col-reverse gap-2 border-t border-slate-200 pt-4 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="min-h-11 rounded-xl px-4 py-2.5 text-sm font-medium text-slate-600 active:bg-slate-100 disabled:opacity-50"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="min-h-11 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white active:bg-slate-800 disabled:opacity-50"
            >
              {submitting ? 'Guardando…' : 'Guardar outfit'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
