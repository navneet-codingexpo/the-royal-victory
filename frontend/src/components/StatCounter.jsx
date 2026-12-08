import useCountUp from '../hooks/useCountUp';
import './StatCounter.css';

export default function StatCounter({ value, suffix = '', label, note }) {
  const { ref, value: display } = useCountUp(value);

  return (
    <article className="stat-counter" ref={ref}>
      <p className="stat-counter__value" aria-label={`${value}${suffix} ${label}`}>
        <span aria-hidden="true">
          {display.toLocaleString('en-IN')}
          {suffix}
        </span>
      </p>
      <h3 className="stat-counter__label">{label}</h3>
      {note && <p className="stat-counter__note">{note}</p>}
    </article>
  );
}
