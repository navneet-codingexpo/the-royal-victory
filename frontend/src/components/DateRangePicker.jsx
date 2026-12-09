import { useEffect, useId, useMemo, useRef, useState } from 'react';
import {
  addMonths,
  daysInMonthGrid,
  formatDisplayDate,
  formatMonthYear,
  getPresetRange,
  isWithinRange,
  parseIsoDate,
  sameDay,
  startOfDay,
  startOfMonth,
  toIsoDate,
} from '../utils/dates';
import './DateRangePicker.css';

const PRESETS = [
  { id: 'custom', label: 'Custom' },
  { id: 'today', label: 'Today' },
  { id: 'tomorrow', label: 'Tomorrow' },
  { id: 'next-7', label: 'Next 7 days' },
  { id: 'this-week', label: 'This week (Today – Sun)' },
  { id: 'next-14', label: 'Next 14 days' },
  { id: 'this-month', label: 'Rest of this month' },
  { id: 'next-30', label: 'Next 30 days' },
  { id: 'next-month', label: 'Next month' },
  { id: 'all-time', label: 'All time' },
];

const WEEKDAYS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

function MonthGrid({
  monthDate,
  start,
  end,
  hoverDate,
  onPick,
  onHover,
}) {
  const days = useMemo(() => daysInMonthGrid(monthDate), [monthDate]);
  const month = monthDate.getMonth();

  return (
    <div className="drp__month">
      <div className="drp__weekdays" aria-hidden="true">
        {WEEKDAYS.map((day, index) => (
          <span key={`${day}-${index}`}>{day}</span>
        ))}
      </div>
      <div className="drp__days">
        {days.map((day) => {
          const inMonth = day.getMonth() === month;
          const isStart = sameDay(day, start);
          const isEnd = sameDay(day, end);
          const rangeEnd = end || hoverDate;
          const inRange =
            start &&
            rangeEnd &&
            isWithinRange(
              day,
              start.getTime() <= rangeEnd.getTime() ? start : rangeEnd,
              start.getTime() <= rangeEnd.getTime() ? rangeEnd : start,
            );
          const classes = [
            'drp__day',
            inMonth ? '' : 'is-outside',
            isStart || isEnd ? 'is-edge' : '',
            isStart ? 'is-start' : '',
            isEnd ? 'is-end' : '',
            inRange ? 'is-in-range' : '',
          ]
            .filter(Boolean)
            .join(' ');

          return (
            <button
              key={toIsoDate(day)}
              type="button"
              className={classes}
              onClick={() => onPick(day)}
              onMouseEnter={() => onHover(day)}
              onFocus={() => onHover(day)}
              aria-label={formatDisplayDate(day)}
              aria-pressed={isStart || isEnd}
            >
              <span>{day.getDate()}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default function DateRangePicker({
  startDate = null,
  endDate = null,
  presetId = 'all-time',
  onChange,
  label = 'Filter by date',
}) {
  const panelId = useId();
  const rootRef = useRef(null);
  const [open, setOpen] = useState(false);
  const [draftStart, setDraftStart] = useState(startDate);
  const [draftEnd, setDraftEnd] = useState(endDate);
  const [draftPreset, setDraftPreset] = useState(presetId);
  const [picking, setPicking] = useState('start');
  const [hoverDate, setHoverDate] = useState(null);
  const [viewMonth, setViewMonth] = useState(() =>
    startOfMonth(startDate || startOfDay(new Date())),
  );

  useEffect(() => {
    if (!open) return undefined;
    setDraftStart(startDate);
    setDraftEnd(endDate);
    setDraftPreset(presetId);
    setPicking('start');
    setHoverDate(null);
    setViewMonth(startOfMonth(startDate || startOfDay(new Date())));

    const onPointer = (event) => {
      if (!rootRef.current?.contains(event.target)) {
        setOpen(false);
      }
    };
    const onKey = (event) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onPointer);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onPointer);
      document.removeEventListener('keydown', onKey);
    };
  }, [open, startDate, endDate, presetId]);

  const triggerLabel = useMemo(() => {
    if (presetId === 'all-time' || (!startDate && !endDate)) return 'All time';
    if (presetId !== 'custom' && presetId !== 'all-time') {
      const preset = PRESETS.find((item) => item.id === presetId);
      if (preset) return preset.label.replace(/\s*\(.*\)$/, '');
    }
    if (startDate && endDate) {
      if (sameDay(startDate, endDate)) return formatDisplayDate(startDate);
      return `${formatDisplayDate(startDate)} – ${formatDisplayDate(endDate)}`;
    }
    if (startDate) return `${formatDisplayDate(startDate)} – …`;
    return 'Select dates';
  }, [presetId, startDate, endDate]);

  const applyRange = (nextStart, nextEnd, nextPreset) => {
    onChange?.({
      startDate: nextStart,
      endDate: nextEnd,
      presetId: nextPreset,
    });
    setOpen(false);
  };

  const selectPreset = (id) => {
    setDraftPreset(id);
    if (id === 'custom') {
      setPicking('start');
      return;
    }
    const range = getPresetRange(id);
    if (!range) return;
    setDraftStart(range.start);
    setDraftEnd(range.end);
    if (range.start) setViewMonth(startOfMonth(range.start));
    applyRange(range.start, range.end, id);
  };

  const pickDay = (day) => {
    setDraftPreset('custom');
    if (picking === 'start' || !draftStart || (draftStart && draftEnd)) {
      setDraftStart(day);
      setDraftEnd(null);
      setPicking('end');
      return;
    }
    if (day.getTime() < draftStart.getTime()) {
      setDraftEnd(draftStart);
      setDraftStart(day);
    } else {
      setDraftEnd(day);
    }
    setPicking('start');
  };

  const commitCustom = () => {
    if (!draftStart) return;
    const end = draftEnd || draftStart;
    applyRange(draftStart, end, 'custom');
  };

  return (
    <div className={`drp${open ? ' is-open' : ''}`} ref={rootRef}>
      <span className="drp__field-label">{label}</span>
      <button
        type="button"
        className="drp__trigger"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((value) => !value)}
      >
        <span className="drp__trigger-value">{triggerLabel}</span>
        <span className="drp__trigger-icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8">
            <rect x="3.5" y="5" width="17" height="15" rx="2" />
            <path d="M8 3.5v3" />
            <path d="M16 3.5v3" />
            <path d="M3.5 10h17" />
          </svg>
        </span>
      </button>

      {open ? (
        <div className="drp__panel" id={panelId} role="dialog" aria-label="Date range">
          <aside className="drp__presets">
            <ul>
              {PRESETS.map((preset) => (
                <li key={preset.id}>
                  <button
                    type="button"
                    className={`drp__preset${draftPreset === preset.id ? ' is-active' : ''}`}
                    onClick={() => selectPreset(preset.id)}
                  >
                    {preset.label}
                  </button>
                </li>
              ))}
            </ul>
          </aside>

          <div className="drp__calendar">
            <div className="drp__inputs">
              <label className="drp__input">
                <span>Start date</span>
                <input
                  type="date"
                  value={toIsoDate(draftStart)}
                  onChange={(event) => {
                    const next = parseIsoDate(event.target.value);
                    setDraftPreset('custom');
                    setDraftStart(next);
                    if (next && draftEnd && next.getTime() > draftEnd.getTime()) {
                      setDraftEnd(next);
                    }
                    if (next) setViewMonth(startOfMonth(next));
                    setPicking('end');
                  }}
                />
              </label>
              <span className="drp__dash" aria-hidden="true">
                —
              </span>
              <label className="drp__input">
                <span>End date</span>
                <input
                  type="date"
                  value={toIsoDate(draftEnd)}
                  onChange={(event) => {
                    const next = parseIsoDate(event.target.value);
                    setDraftPreset('custom');
                    setDraftEnd(next);
                    if (next && draftStart && next.getTime() < draftStart.getTime()) {
                      setDraftStart(next);
                    }
                    if (next) setViewMonth(startOfMonth(next));
                    setPicking('start');
                  }}
                />
              </label>
            </div>

            <div className="drp__nav">
              <p className="drp__nav-label">{formatMonthYear(viewMonth)}</p>
              <div className="drp__nav-actions">
                <button
                  type="button"
                  className="drp__nav-btn"
                  aria-label="Previous month"
                  onClick={() => setViewMonth((month) => addMonths(month, -1))}
                >
                  ‹
                </button>
                <button
                  type="button"
                  className="drp__nav-btn"
                  aria-label="Next month"
                  onClick={() => setViewMonth((month) => addMonths(month, 1))}
                >
                  ›
                </button>
              </div>
            </div>

            <div className="drp__months">
              <MonthGrid
                monthDate={viewMonth}
                start={draftStart}
                end={draftEnd}
                hoverDate={picking === 'end' ? hoverDate : null}
                onPick={pickDay}
                onHover={setHoverDate}
              />
            </div>

            <div className="drp__footer">
              <button
                type="button"
                className="drp__footer-btn"
                onClick={() => {
                  setDraftStart(null);
                  setDraftEnd(null);
                  setDraftPreset('all-time');
                  applyRange(null, null, 'all-time');
                }}
              >
                Clear
              </button>
              <button
                type="button"
                className="drp__footer-btn drp__footer-btn--primary"
                onClick={commitCustom}
                disabled={!draftStart}
              >
                Apply
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
