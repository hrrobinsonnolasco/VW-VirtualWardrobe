import { useState } from 'react';
import ProbadorHumano from './ProbadorHumano';
import ProbadorControls, { BODY_DEFAULTS } from './ProbadorControls';
import ProbadorPoseControls from './ProbadorPoseControls';
import { DEFAULT_POSE } from '../../constants/probador';

export default function ProbadorPanel({
  prendaEquipada,
  canSaveOutfit = false,
  onSaveOutfit,
}) {
  const [poseActiva, setPoseActiva] = useState(DEFAULT_POSE);
  const [estatura, setEstatura] = useState(BODY_DEFAULTS.estatura);
  const [peso, setPeso] = useState(BODY_DEFAULTS.peso);

  return (
    <section aria-label="Probador" className="space-y-4">
      <ProbadorHumano
        poseActiva={poseActiva}
        estatura={estatura}
        peso={peso}
        prendaEquipada={prendaEquipada}
      />
      <ProbadorPoseControls poseActiva={poseActiva} onPoseChange={setPoseActiva} />
      <ProbadorControls
        estatura={estatura}
        peso={peso}
        onEstaturaChange={setEstatura}
        onPesoChange={setPeso}
      />

      <button
        type="button"
        onClick={onSaveOutfit}
        disabled={!canSaveOutfit}
        title={
          canSaveOutfit
            ? 'Guardar la combinación actual como outfit favorito'
            : 'Equipa al menos una prenda limpia para guardar un outfit'
        }
        className="min-h-11 w-full shrink-0 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 ring-1 ring-slate-300 transition active:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
      >
        Guardar outfit
      </button>
    </section>
  );
}
