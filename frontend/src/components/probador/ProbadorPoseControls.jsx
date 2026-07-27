import { PROBADOR_POSES } from '../../constants/probador';

export default function ProbadorPoseControls({ poseActiva, onPoseChange }) {
  return (
    <div className="rounded-lg border border-slate-200 bg-white p-4">
      <p className="mb-2 text-sm font-medium text-slate-700">Pose</p>
      <div className="flex flex-wrap gap-2">
        {PROBADOR_POSES.map(({ id, label }) => (
          <button
            key={id}
            type="button"
            onClick={() => onPoseChange(id)}
            className={`rounded-full px-3 py-1.5 text-sm transition-colors ${
              poseActiva === id
                ? 'bg-indigo-600 text-white'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            {label}
          </button>
        ))}
      </div>
    </div>
  );
}
