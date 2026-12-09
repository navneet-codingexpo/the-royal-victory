import useCountUp from '../hooks/useCountUp';
import './StatCounter.css';

export default function StatCounter({
  value = 0,
  suffix = '',
  unit,
  label,
  note,
  display,
}) {
  const isStatic = Boolean(display);
  const { ref, value: animated } = useCountUp(isStatic ? 0 : value, {
    startOnView: !isStatic,
  });

  const primary = isStatic ? display : `${animated.toLocaleString('en-IN')}${suffix}`;
  const ariaValue = [isStatic ? display : `${value.toLocaleString('en-IN')}${suffix}`, unit]
    .filter(Boolean)
    .join(' ');

  const valueClass = [
    'stat-counter__value',
    isStatic ? 'stat-counter__value--text' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <article className="stat-counter" ref={ref}>
      <div className="stat-counter__figure" aria-label={`${ariaValue} ${label}`}>
        <p className={valueClass} aria-hidden="true">
          {primary}
        </p>
        {unit && (
          <p className="stat-counter__unit" aria-hidden="true">
            {unit}
          </p>
        )}
      </div>
      <h3 className="stat-counter__label">{label}</h3>
      {note && <p className="stat-counter__note">{note}</p>}
    </article>
  );
}
