import { PROBADOR_LAYERS, Z_INDEX_CLASS, getModeloBasePath } from '../../constants/probador';
import { getPrendaImageForPose } from '../../utils/prendaImagen';
import { getProbadorTransform } from '../../constants/probadorDimensions';

function Capa({ src, zIndex, alt }) {
  if (!src) return null;
  return (
    <img
      src={src}
      alt={alt}
      className={`absolute inset-0 h-full w-full object-contain pointer-events-none ${Z_INDEX_CLASS[zIndex]}`}
      draggable={false}
    />
  );
}

export default function ProbadorHumano({
  poseActiva,
  estatura,
  peso,
  prendaEquipada,
}) {
  const { scaleX, scaleY } = getProbadorTransform(estatura, peso);
  const modeloSrc = getModeloBasePath(poseActiva);

  const capas = [
    { key: 'calzado', z: PROBADOR_LAYERS.calzado, prenda: prendaEquipada.calzado },
    { key: 'inferior', z: PROBADOR_LAYERS.inferior, prenda: prendaEquipada.inferior },
    { key: 'superior', z: PROBADOR_LAYERS.superior, prenda: prendaEquipada.superior },
  ];

  return (
    <div
      className="relative aspect-[3/4] w-full max-w-md mx-auto overflow-hidden rounded-xl bg-gradient-to-b from-slate-100 to-slate-200"
      data-testid="probador-humano"
    >
      <div
        className="absolute inset-0 origin-bottom transition-transform duration-200"
        style={{ transform: `scaleX(${scaleX}) scaleY(${scaleY})` }}
      >
        <Capa src={modeloSrc} zIndex={PROBADOR_LAYERS.modelo} alt="Modelo base" />
        {capas.map(({ key, z, prenda }) => (
          <Capa
            key={key}
            src={prenda ? getPrendaImageForPose(prenda, poseActiva) : null}
            zIndex={z}
            alt={prenda?.nombre ?? key}
          />
        ))}
      </div>
    </div>
  );
}
