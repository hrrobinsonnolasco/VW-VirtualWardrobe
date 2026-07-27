export default function ConfirmSheet({
  open,
  title,
  message,
  error = null,
  confirmLabel = 'Confirmar',
  cancelLabel = 'Cancelar',
  destructive = false,
  loading = false,
  onConfirm,
  onCancel,
}) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[60] flex items-end justify-center sm:items-center"
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="confirm-sheet-title"
      aria-describedby="confirm-sheet-message"
    >
      <button
        type="button"
        className="absolute inset-0 bg-slate-900/50"
        aria-label="Cerrar"
        onClick={onCancel}
      />

      <div className="relative w-full max-w-sm rounded-t-2xl bg-white p-5 shadow-xl sm:rounded-2xl safe-bottom">
        <h3 id="confirm-sheet-title" className="text-lg font-semibold text-slate-900">
          {title}
        </h3>
        <p id="confirm-sheet-message" className="mt-2 text-sm text-slate-600">
          {message}
        </p>

        {error && (
          <p className="mt-3 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
            {error}
          </p>
        )}

        <div className="mt-5 flex flex-col gap-2">
          <button
            type="button"
            onClick={onConfirm}
            disabled={loading}
            className={`min-h-11 rounded-xl px-4 py-2.5 text-sm font-semibold transition disabled:opacity-50 ${
              destructive
                ? 'bg-red-600 text-white hover:bg-red-700 active:bg-red-800'
                : 'bg-slate-900 text-white hover:bg-slate-800 active:bg-slate-950'
            }`}
          >
            {loading ? 'Procesando…' : confirmLabel}
          </button>
          <button
            type="button"
            onClick={onCancel}
            disabled={loading}
            className="min-h-11 rounded-xl px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-100 active:bg-slate-200 disabled:opacity-50"
          >
            {cancelLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
