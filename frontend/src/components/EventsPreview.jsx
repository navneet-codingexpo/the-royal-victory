import { useMemo, useState } from 'react';
import Button from './Button';
import DateRangePicker from './DateRangePicker';
import SectionHeading from './SectionHeading';
import { isWithinRange, startOfDay } from '../utils/dates';
import './EventsPreview.css';

function formatEventDate(iso) {
  try {
    return new Intl.DateTimeFormat('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    }).format(new Date(`${iso}T12:00:00`));
  } catch {
    return iso;
  }
}

function formatWeekday(iso) {
  try {
    return new Intl.DateTimeFormat('en-IN', {
      weekday: 'short',
    }).format(new Date(`${iso}T12:00:00`));
  } catch {
    return '';
  }
}

export default function EventsPreview({ content, preview = true }) {
  const { title, intro, cta, registerTo, items } = content;
  const [range, setRange] = useState('upcoming'); // upcoming | past
  const [dateFilter, setDateFilter] = useState({
    startDate: null,
    endDate: null,
    presetId: 'all-time',
  });

  const today = useMemo(() => startOfDay(new Date()), []);
  const hasDateFilter = Boolean(dateFilter.startDate && dateFilter.endDate);

  const filtered = useMemo(() => {
    const list = items
      .map((item) => ({
        ...item,
        when: startOfDay(new Date(`${item.date}T12:00:00`)),
      }))
      .filter((item) => {
        const isUpcoming = item.when.getTime() >= today.getTime();
        if (range === 'upcoming' && !isUpcoming) return false;
        if (range === 'past' && isUpcoming) return false;
        if (hasDateFilter) {
          return isWithinRange(item.when, dateFilter.startDate, dateFilter.endDate);
        }
        return true;
      })
      .sort((a, b) =>
        range === 'past'
          ? b.when.getTime() - a.when.getTime()
          : a.when.getTime() - b.when.getTime(),
      );

    if (preview && !hasDateFilter) {
      return list.slice(0, 6);
    }
    return list;
  }, [items, range, dateFilter, hasDateFilter, preview, today]);

  const emptyCopy =
    items.length === 0
      ? 'Published seminars will appear here.'
      : range === 'past'
        ? 'No past events match this filter.'
        : 'No upcoming events match this filter.';

  return (
    <section className="section gatherings" aria-labelledby="events-preview-heading">
      <div className="container">
        <div className="gatherings__head">
          <SectionHeading id="events-preview-heading" title={title} intro={intro} />
          {preview && (
            <Button to={cta.to} variant="secondary" className="gatherings__all-btn">
              {cta.label}
            </Button>
          )}
        </div>

        <div className="gatherings__toolbar" role="group" aria-label="Event filters">
          <div className="gatherings__tabs" role="tablist" aria-label="Event range">
            <button
              type="button"
              role="tab"
              aria-selected={range === 'upcoming'}
              className={`gatherings__tab${range === 'upcoming' ? ' is-active' : ''}`}
              onClick={() => setRange('upcoming')}
            >
              Upcoming
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={range === 'past'}
              className={`gatherings__tab${range === 'past' ? ' is-active' : ''}`}
              onClick={() => setRange('past')}
            >
              Past events
            </button>
          </div>

          <DateRangePicker
            startDate={dateFilter.startDate}
            endDate={dateFilter.endDate}
            presetId={dateFilter.presetId}
            onChange={setDateFilter}
            label="Filter by date"
          />
        </div>

        {filtered.length === 0 ? (
          <p className="gatherings__empty" role="status">
            {emptyCopy}
          </p>
        ) : (
          <div className="gatherings__grid">
            {filtered.map((item) => (
              <article key={item.id} className="gathering-card">
                <div className="gathering-card__dateblock" aria-hidden="true">
                  <span className="gathering-card__weekday">{formatWeekday(item.date)}</span>
                  <span className="gathering-card__day">
                    {formatEventDate(item.date).split(' ')[0]}
                  </span>
                  <span className="gathering-card__month">
                    {formatEventDate(item.date).split(' ').slice(1).join(' ')}
                  </span>
                </div>
                <div className="gathering-card__body">
                  <p className="gathering-card__eyebrow">
                    {range === 'past' ? 'Past gathering' : 'Scheduled gathering'}
                  </p>
                  <h3>{item.title}</h3>
                  <p className="gathering-card__venue">
                    <span className="gathering-card__venue-label">Venue</span>
                    <span>{item.place}</span>
                  </p>
                  {(range === 'upcoming' || preview) && (
                    <div className="gathering-card__actions">
                      {range === 'upcoming' ? (
                        <Button
                          to={`${registerTo}?event=${encodeURIComponent(item.id)}`}
                          variant="secondary"
                          size="sm"
                          className="gathering-card__register"
                        >
                          Register
                        </Button>
                      ) : (
                        <Button
                          to={cta.to}
                          variant="secondary"
                          size="sm"
                          className="gathering-card__register"
                        >
                          View recap
                        </Button>
                      )}
                    </div>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
