import { indiaStates } from '../content/about';
import './IndiaMap.css';

/**
 * Pan-India map block:
 * - Google Maps embed focused on India
 * - Full list of states & UTs for clear state-name visibility
 */
export default function IndiaMap({ note }) {
  return (
    <div className="india-map">
      <div className="india-map__frame">
        <iframe
          title="Map of India"
          src="https://maps.google.com/maps?q=India&z=5&hl=en&output=embed"
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          allowFullScreen
        />
      </div>

      {note && <p className="india-map__note">{note}</p>}

      <div className="india-map__states">
        <h3 className="india-map__states-title">States & Union Territories</h3>
        <ul className="india-map__state-list">
          {indiaStates.map((state) => (
            <li key={state}>{state}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}
