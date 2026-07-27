import { BODY_DEFAULTS, BODY_RANGES } from '../../constants/probadorDimensions';

export default function ProbadorControls({ estatura, peso, onEstaturaChange, onPesoChange }) {
  return (
    <div className="space-y-4 rounded-lg border border-slate-200 bg-white p-4">
      <div>
        <label htmlFor="estatura" className="mb-1 block text-sm font-medium text-slate-700">
          Estatura: {estatura.toFixed(2)} m
        </label>
        <input
          id="estatura"
          type="range"
          min={BODY_RANGES.estatura.min}
          max={BODY_RANGES.estatura.max}
          step={BODY_RANGES.estatura.step}
          value={estatura}
          onChange={(e) => onEstaturaChange(Number(e.target.value))}
          className="w-full"
        />
      </div>
      <div>
        <label htmlFor="peso" className="mb-1 block text-sm font-medium text-slate-700">
          Contextura: {peso.toFixed(2)}
        </label>
        <input
          id="peso"
          type="range"
          min={BODY_RANGES.peso.min}
          max={BODY_RANGES.peso.max}
          step={BODY_RANGES.peso.step}
          value={peso}
          onChange={(e) => onPesoChange(Number(e.target.value))}
          className="w-full"
        />
      </div>
    </div>
  );
}

export { BODY_DEFAULTS };
