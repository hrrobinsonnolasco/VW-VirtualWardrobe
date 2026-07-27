import { useEffect, useState } from 'react';
import { CATEGORIAS, CATEGORIA_ICONS, ESTADOS, ESTADO_STYLES } from '../constants/prendas';
import { INITIAL_FORM, PLACEHOLDER_IMAGES } from '../constants/addPrendaForm';
import { createPrenda } from '../services/prendasApi';

export default function AddPrendaModal({ open, onClose, onCreated }) {
  const [form, setForm] = useState(INITIAL_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (open) {
      setForm(INITIAL_FORM);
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

  function updateField(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
    setError(null);
  }

  function usePlaceholder() {
    setForm((prev) => ({
      ...prev,
      url_imagen: PLACEHOLDER_IMAGES[prev.categoria],
    }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      const prenda = await createPrenda(form);
      onCreated(prenda);
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  const previewUrl = form.url_imagen.trim();

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center sm:items-center"
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-prenda-title"
    >
      <button
        type="button"
        className="absolute inset-0 bg-slate-900/50"
        aria-label="Cerrar modal"
        onClick={onClose}
      />

      <div className="relative flex max-h-[92dvh] w-full max-w-lg flex-col rounded-t-2xl bg-white shadow-xl sm:max-h-[90vh] sm:rounded-2xl safe-bottom">
        <div className="shrink-0 border-b border-slate-200 px-5 py-4 sm:px-6">
          <h2 id="add-prenda-title" className="text-lg font-semibold text-slate-900">
            Añadir prenda
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Registra una nueva pieza en tu armario virtual.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col">
          <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-5 py-4 sm:px-6 sm:py-5">
          <div>
            <label htmlFor="nombre" className="mb-1.5 block text-sm font-medium text-slate-700">
              Nombre
            </label>
            <input
              id="nombre"
              type="text"
              required
              value={form.nombre}
              onChange={(e) => updateField('nombre', e.target.value)}
              placeholder="Ej. Camiseta blanca"
              className="w-full rounded-xl border border-slate-300 px-3 py-3 text-base outline-none focus:border-slate-500 focus:ring-2 focus:ring-slate-200 sm:py-2 sm:text-sm"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="categoria" className="mb-1.5 block text-sm font-medium text-slate-700">
                Categoría
              </label>
              <select
                id="categoria"
                value={form.categoria}
                onChange={(e) => updateField('categoria', e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-3 text-base outline-none focus:border-slate-500 focus:ring-2 focus:ring-slate-200 sm:py-2 sm:text-sm"
              >
                {CATEGORIAS.map((cat) => (
                  <option key={cat} value={cat}>
                    {CATEGORIA_ICONS[cat]} {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="estado" className="mb-1.5 block text-sm font-medium text-slate-700">
                Estado
              </label>
              <select
                id="estado"
                value={form.estado}
                onChange={(e) => updateField('estado', e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-3 text-base outline-none focus:border-slate-500 focus:ring-2 focus:ring-slate-200 sm:py-2 sm:text-sm"
              >
                {ESTADOS.map((est) => (
                  <option key={est} value={est}>
                    {ESTADO_STYLES[est].label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="url_imagen" className="mb-1.5 block text-sm font-medium text-slate-700">
              URL de imagen
            </label>
            <input
              id="url_imagen"
              type="url"
              required
              value={form.url_imagen}
              onChange={(e) => updateField('url_imagen', e.target.value)}
              placeholder="https://ejemplo.com/imagen.jpg"
              className="w-full rounded-xl border border-slate-300 px-3 py-3 text-base outline-none focus:border-slate-500 focus:ring-2 focus:ring-slate-200 sm:py-2 sm:text-sm"
            />
            <button
              type="button"
              onClick={usePlaceholder}
              className="mt-2 min-h-11 text-sm font-medium text-slate-600 underline-offset-2 active:text-slate-900"
            >
              Usar imagen de ejemplo para {form.categoria.toLowerCase()}
            </button>
          </div>

          {previewUrl && (
            <div className="overflow-hidden rounded-lg border border-slate-200 bg-slate-50">
              <p className="border-b border-slate-200 px-3 py-2 text-xs font-medium uppercase tracking-wide text-slate-500">
                Vista previa
              </p>
              <img
                src={previewUrl}
                alt="Vista previa"
                className="mx-auto aspect-square max-h-40 w-full object-cover"
                onError={(e) => {
                  e.currentTarget.classList.add('hidden');
                }}
              />
            </div>
          )}

          {error && (
            <p className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
              {error}
            </p>
          )}
          </div>

          <div className="flex shrink-0 flex-col-reverse gap-2 border-t border-slate-200 px-5 py-4 sm:flex-row sm:justify-end sm:px-6 safe-bottom">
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
              {submitting ? 'Guardando…' : 'Añadir al armario'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
