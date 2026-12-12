import { useCallback, useEffect, useMemo, useState } from 'react';
import { seminarContent } from '../content/seminar';
import { adminFetch, isAdminSession } from '../utils/auth';
import { exportCsv } from '../utils/exportCsv';
import { tenDigitMobile } from '../utils/mobile';

const emptyEvent = { title: '', date: '', place: '' };

function labelFor(options, value) {
  return options.find((option) => option.value === value)?.label || value || '—';
}

function formatSubmitted(value) {
  if (!value) return '';
  const iso = value.includes('T') ? value : `${value.replace(' ', 'T')}Z`;
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date);
}

function registrationGroups(item, events) {
  const date = seminarDate(item, events);
  const venue = venueFor(item, events);
  return [
    {
      title: 'Seminar',
      rows: [
        ['Event', item.eventTitle || 'General registration'],
        ['Date', date ? formatEventDate(date) : '—'],
        ['Venue', venue || '—'],
        ['Submitted', formatSubmitted(item.createdAt)],
        ['Status', item.status === 'disabled' ? 'Disabled' : 'Active'],
        ['Remark', item.remark || '—'],
      ],
    },
    {
      title: 'Personal information',
      rows: [
        ['Full name', item.fullName],
        ['Mobile number', item.mobile],
        ['Email address', item.email],
        ['City', item.city],
        ['State', item.state],
      ],
    },
    {
      title: 'Professional background',
      rows: [
        ['Current occupation', labelFor(seminarContent.occupations, item.occupation)],
        ['Total experience in direct selling', labelFor(seminarContent.experience, item.experience)],
      ],
    },
    {
      title: 'Learning interests',
      rows: [
        ['Area they most want to develop', labelFor(seminarContent.focusAreas, item.focusArea)],
        ['What they expect to gain', item.expectation],
        ['Consent to be contacted', item.consent ? 'Yes' : 'No'],
      ],
    },
  ];
}

function uniqueSorted(values) {
  return [...new Set(values.map((value) => String(value || '').trim()).filter(Boolean))].sort((a, b) =>
    a.localeCompare(b, 'en', { sensitivity: 'base' }),
  );
}

function matchedSeminar(item, events) {
  return events.find((event) => event.id === item.eventId);
}

function seminarDate(item, events) {
  return item.eventDate || matchedSeminar(item, events)?.date || '';
}

function venueFor(item, events) {
  return item.eventPlace || matchedSeminar(item, events)?.place || '';
}

function formatEventDate(iso) {
  if (!iso) return '';
  const date = new Date(`${iso}T12:00:00`);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

async function readJson(response) {
  const data = await response.json().catch(() => ({}));
  if (!response.ok || data.ok === false) {
    throw new Error(data.message || 'Something went wrong. Please try again.');
  }
  return data;
}

function RemarkEditor({ item, onSaved }) {
  const [remark, setRemark] = useState(item.remark || '');
  const [saving, setSaving] = useState(false);
  const [note, setNote] = useState('');

  useEffect(() => {
    setRemark(item.remark || '');
  }, [item.id, item.remark]);

  async function saveRemark() {
    setSaving(true);
    setNote('');
    try {
      const data = await readJson(
        await adminFetch(`/api/admin/seminar/registrations/${item.id}`, {
          method: 'PATCH',
          body: JSON.stringify({ remark }),
        }),
      );
      onSaved(data.registration);
      setNote('Saved.');
    } catch (err) {
      setNote(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="seminar-admin__remark">
      <label>
        Remark
        <textarea
          value={remark}
          maxLength={2000}
          rows={3}
          placeholder="Add a note for the team"
          onChange={(event) => setRemark(event.target.value)}
        />
      </label>
      <div className="seminar-admin__actions">
        <button type="button" className="seminar-admin__btn seminar-admin__btn--primary" disabled={saving} onClick={saveRemark}>
          {saving ? 'Saving…' : 'Save remark'}
        </button>
        {note ? <span>{note}</span> : null}
      </div>
    </div>
  );
}

export default function SeminarAdmin({ onChange }) {
  const canManageEvents = isAdminSession();
  const [events, setEvents] = useState([]);
  const [registrations, setRegistrations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const [eventForm, setEventForm] = useState(emptyEvent);
  const [publishing, setPublishing] = useState(false);
  const [editingEventId, setEditingEventId] = useState('');
  const [eventDraft, setEventDraft] = useState(emptyEvent);
  const [editingRegistrationId, setEditingRegistrationId] = useState(null);
  const [registrationDraft, setRegistrationDraft] = useState(null);
  const [busyId, setBusyId] = useState('');
  const [composerOpen, setComposerOpen] = useState(false);
  const [seminarsOpen, setSeminarsOpen] = useState(false);
  const [filters, setFilters] = useState({ query: '', eventId: '', venue: '', city: '' });
  const [openRegistrationId, setOpenRegistrationId] = useState(null);
  const [remarkRegistrationId, setRemarkRegistrationId] = useState(null);

  const load = useCallback(async () => {
    setError('');
    const [eventsResponse, registrationsResponse] = await Promise.all([
      adminFetch('/api/admin/seminar/events'),
      adminFetch('/api/admin/seminar/registrations'),
    ]);
    const eventsData = await readJson(eventsResponse);
    const registrationsData = await readJson(registrationsResponse);
    setEvents(eventsData.events);
    setRegistrations(registrationsData.registrations);
  }, []);

  useEffect(() => {
    let cancelled = false;
    load()
      .catch((err) => {
        if (!cancelled) setError(err.message);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [load]);

  function flash(message) {
    setNotice(message);
    setError('');
  }

  async function publishEvent(event) {
    event.preventDefault();
    setPublishing(true);
    setError('');
    try {
      await readJson(
        await adminFetch('/api/admin/seminar/events', {
          method: 'POST',
          body: JSON.stringify(eventForm),
        }),
      );
      setEventForm(emptyEvent);
      setComposerOpen(false);
      await load();
      onChange?.();
      flash('Event published. It now appears on the gatherings calendar.');
    } catch (err) {
      setError(err.message);
    } finally {
      setPublishing(false);
    }
  }

  function startEditEvent(item) {
    setEditingEventId(item.id);
    setEventDraft({ title: item.title, date: item.date, place: item.place });
    setEditingRegistrationId(null);
  }

  async function saveEvent(event) {
    event.preventDefault();
    setBusyId(editingEventId);
    try {
      await readJson(
        await adminFetch(`/api/admin/seminar/events/${editingEventId}`, {
          method: 'PATCH',
          body: JSON.stringify(eventDraft),
        }),
      );
      setEditingEventId('');
      await load();
      onChange?.();
      flash('Event updated.');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId('');
    }
  }

  async function setEventStatus(item, status) {
    setBusyId(item.id);
    try {
      await readJson(
        await adminFetch(`/api/admin/seminar/events/${item.id}`, {
          method: 'PATCH',
          body: JSON.stringify({ status }),
        }),
      );
      await load();
      onChange?.();
      flash(status === 'published' ? 'Event published.' : 'Event disabled.');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId('');
    }
  }

  async function removeEvent(item) {
    const confirmed = window.confirm(`Delete “${item.title}”? Registrations already received will stay in the list.`);
    if (!confirmed) return;
    setBusyId(item.id);
    try {
      await readJson(
        await adminFetch(`/api/admin/seminar/events/${item.id}`, { method: 'DELETE' }),
      );
      if (editingEventId === item.id) setEditingEventId('');
      await load();
      onChange?.();
      flash('Event deleted.');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId('');
    }
  }

  function startEditRegistration(item) {
    setEditingRegistrationId(item.id);
    setRegistrationDraft({
      eventId: item.eventId,
      fullName: item.fullName,
      mobile: item.mobile,
      email: item.email,
      city: item.city,
      state: item.state,
      occupation: item.occupation,
      experience: item.experience,
      focusArea: item.focusArea,
      expectation: item.expectation,
    });
    setEditingEventId('');
  }

  function updateDraft(event) {
    const { name, value } = event.target;
    const nextValue = name === 'mobile' ? tenDigitMobile(value) : value;
    setRegistrationDraft((current) => ({ ...current, [name]: nextValue }));
  }

  async function saveRegistration(event) {
    event.preventDefault();
    setBusyId(`reg-${editingRegistrationId}`);
    try {
      await readJson(
        await adminFetch(`/api/admin/seminar/registrations/${editingRegistrationId}`, {
          method: 'PATCH',
          body: JSON.stringify(registrationDraft),
        }),
      );
      setEditingRegistrationId(null);
      await load();
      onChange?.();
      flash('Registration updated.');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId('');
    }
  }

  async function setRegistrationStatus(item, status) {
    setBusyId(`reg-${item.id}`);
    try {
      await readJson(
        await adminFetch(`/api/admin/seminar/registrations/${item.id}`, {
          method: 'PATCH',
          body: JSON.stringify({ status }),
        }),
      );
      await load();
      onChange?.();
      flash(status === 'disabled' ? 'Registration disabled.' : 'Registration enabled.');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId('');
    }
  }

  async function removeRegistration(item) {
    const confirmed = window.confirm(`Delete the registration from ${item.fullName}?`);
    if (!confirmed) return;
    setBusyId(`reg-${item.id}`);
    try {
      await readJson(
        await adminFetch(`/api/admin/seminar/registrations/${item.id}`, { method: 'DELETE' }),
      );
      if (editingRegistrationId === item.id) setEditingRegistrationId(null);
      if (openRegistrationId === item.id) setOpenRegistrationId(null);
      if (remarkRegistrationId === item.id) setRemarkRegistrationId(null);
      await load();
      onChange?.();
      flash('Registration deleted.');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId('');
    }
  }

  const venues = useMemo(() => uniqueSorted(events.map((event) => event.place)), [events]);
  const cities = useMemo(() => uniqueSorted(registrations.map((item) => item.city)), [registrations]);
  const filtered = useMemo(() => {
    const query = filters.query.trim().toLowerCase();
    return registrations.filter((item) => {
      const venue = venueFor(item, events);
      if (filters.eventId && item.eventId !== filters.eventId) return false;
      if (filters.venue && venue !== filters.venue) return false;
      if (filters.city && item.city.trim() !== filters.city) return false;
      if (!query) return true;
      const haystack = [item.fullName, item.email, item.mobile, item.city, item.state, item.eventTitle, item.remark, venue]
        .join(' ')
        .toLowerCase();
      return haystack.includes(query);
    });
  }, [registrations, events, filters]);
  const filtersActive = Boolean(filters.query || filters.eventId || filters.venue || filters.city);

  function setFilter(name, value) {
    setFilters((current) => ({ ...current, [name]: value }));
  }

  function clearFilters() {
    setFilters({ query: '', eventId: '', venue: '', city: '' });
  }

  if (loading) {
    return <p className="seminar-admin__status">Loading seminar records…</p>;
  }

  return (
    <div className="seminar-admin">
      {error ? (
        <p className="seminar-admin__banner seminar-admin__banner--error" role="alert">
          {error}
        </p>
      ) : null}
      {notice ? (
        <p className="seminar-admin__banner" role="status">
          {notice}
        </p>
      ) : null}

      {canManageEvents ? (
      <div className="seminar-admin__toolbar">
        <button
          type="button"
          className="seminar-admin__btn seminar-admin__btn--primary"
          aria-expanded={composerOpen}
          onClick={() => {
            setComposerOpen((open) => !open);
            setSeminarsOpen(false);
          }}
        >
          {composerOpen ? 'Close' : 'Post a seminar'}
        </button>
        <button
          type="button"
          className="seminar-admin__btn"
          aria-expanded={seminarsOpen}
          onClick={() => {
            setSeminarsOpen((open) => !open);
            setComposerOpen(false);
          }}
        >
          Posted seminars ({events.length})
        </button>
      </div>
      ) : null}

      {canManageEvents && composerOpen ? (
        <form className="seminar-admin__publish" onSubmit={publishEvent}>
          <div className="seminar-admin__block-head">
            <h2>Post a seminar</h2>
            <p>Publishing adds it to the gatherings calendar so people can register.</p>
          </div>
          <div className="seminar-admin__fields">
            <label>
              Seminar title
              <input
                name="title"
                value={eventForm.title}
                onChange={(event) => setEventForm((current) => ({ ...current, title: event.target.value }))}
                placeholder="For example, health awareness seminar"
                required
                maxLength={160}
              />
            </label>
            <label>
              Date
              <input
                name="date"
                type="date"
                value={eventForm.date}
                onChange={(event) => setEventForm((current) => ({ ...current, date: event.target.value }))}
                required
              />
            </label>
            <label>
              Venue
              <input
                name="place"
                value={eventForm.place}
                onChange={(event) => setEventForm((current) => ({ ...current, place: event.target.value }))}
                placeholder="For example, Patna"
                required
                maxLength={120}
              />
            </label>
          </div>
          <div className="seminar-admin__actions">
            <button type="submit" className="seminar-admin__btn seminar-admin__btn--primary" disabled={publishing}>
              {publishing ? 'Publishing…' : 'Publish seminar'}
            </button>
            <button type="button" className="seminar-admin__btn" onClick={() => setComposerOpen(false)}>
              Cancel
            </button>
          </div>
        </form>
      ) : null}

      {seminarsOpen ? (
        <section className="seminar-admin__block" aria-labelledby="seminar-events-heading">
          <div className="seminar-admin__block-head">
            <h2 id="seminar-events-heading">Posted seminars</h2>
            <p>Disable a seminar to take it off the calendar. Existing registrations stay in the list below.</p>
          </div>
          <ul className="seminar-admin__list">
            {events.map((item) => (
              <li key={item.id} className={item.status === 'disabled' ? 'is-disabled' : ''}>
                {editingEventId === item.id ? (
                  <form className="seminar-admin__edit" onSubmit={saveEvent}>
                    <label>
                      Seminar title
                      <input
                        value={eventDraft.title}
                        onChange={(event) => setEventDraft((current) => ({ ...current, title: event.target.value }))}
                        required
                      />
                    </label>
                    <label>
                      Date
                      <input
                        type="date"
                        value={eventDraft.date}
                        onChange={(event) => setEventDraft((current) => ({ ...current, date: event.target.value }))}
                        required
                      />
                    </label>
                    <label>
                      Venue
                      <input
                        value={eventDraft.place}
                        onChange={(event) => setEventDraft((current) => ({ ...current, place: event.target.value }))}
                        required
                      />
                    </label>
                    <div className="seminar-admin__actions">
                      <button type="submit" className="seminar-admin__btn seminar-admin__btn--primary" disabled={busyId === item.id}>
                        Save
                      </button>
                      <button type="button" className="seminar-admin__btn" onClick={() => setEditingEventId('')}>
                        Cancel
                      </button>
                    </div>
                  </form>
                ) : (
                  <>
                    <div className="seminar-admin__summary">
                      <p className="seminar-admin__kicker">{formatEventDate(item.date)}</p>
                      <h3>{item.title}</h3>
                      <p>{item.place}</p>
                      <span className={`seminar-admin__pill seminar-admin__pill--${item.status}`}>
                        {item.status === 'published' ? 'Published' : 'Disabled'}
                      </span>
                    </div>
                    <div className="seminar-admin__actions">
                      {item.status === 'published' ? (
                        <button type="button" className="seminar-admin__btn" onClick={() => setEventStatus(item, 'disabled')} disabled={busyId === item.id}>
                          Disable
                        </button>
                      ) : (
                        <button type="button" className="seminar-admin__btn seminar-admin__btn--primary" onClick={() => setEventStatus(item, 'published')} disabled={busyId === item.id}>
                          Publish
                        </button>
                      )}
                      <button type="button" className="seminar-admin__btn" onClick={() => startEditEvent(item)}>
                        Edit
                      </button>
                      <button type="button" className="seminar-admin__btn seminar-admin__btn--danger" onClick={() => removeEvent(item)}>
                        Delete
                      </button>
                    </div>
                  </>
                )}
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <section className="seminar-admin__directory" aria-labelledby="seminar-registrations-heading">
        <div className="seminar-admin__block-head seminar-admin__block-head--split">
          <div>
            <h2 id="seminar-registrations-heading">Registrations</h2>
            <p>Filter by seminar, venue, or the city a person entered. Open a row to read every answer.</p>
          </div>
          <button
            type="button"
            className="seminar-admin__btn seminar-admin__btn--primary"
            disabled={filtered.length === 0}
            onClick={() => {
              exportCsv(
                'seminar-registrations',
                [
                  { label: 'Submitted', value: (row) => formatSubmitted(row.createdAt) },
                  { label: 'Full name', value: (row) => row.fullName },
                  { label: 'Mobile', value: (row) => row.mobile },
                  { label: 'Email', value: (row) => row.email },
                  { label: 'City', value: (row) => row.city },
                  { label: 'State', value: (row) => row.state },
                  { label: 'Seminar', value: (row) => row.eventTitle || 'General registration' },
                  { label: 'Seminar date', value: (row) => formatEventDate(seminarDate(row, events)) },
                  { label: 'Venue', value: (row) => venueFor(row, events) },
                  {
                    label: 'Occupation',
                    value: (row) => labelFor(seminarContent.occupations, row.occupation),
                  },
                  {
                    label: 'Experience',
                    value: (row) => labelFor(seminarContent.experience, row.experience),
                  },
                  {
                    label: 'Focus area',
                    value: (row) => labelFor(seminarContent.focusAreas, row.focusArea),
                  },
                  { label: 'Expectation', value: (row) => row.expectation },
                  { label: 'Remark', value: (row) => row.remark || '' },
                  { label: 'Status', value: (row) => (row.status === 'disabled' ? 'Disabled' : 'Active') },
                ],
                filtered,
              );
            }}
          >
            Export
          </button>
        </div>

        <form className="seminar-admin__filters" onSubmit={(event) => event.preventDefault()}>
          <label className="seminar-admin__search">
            Search
            <input
              type="search"
              value={filters.query}
              onChange={(event) => setFilter('query', event.target.value)}
              placeholder="Name, phone, or email"
            />
          </label>
          <label>
            Seminar
            <select value={filters.eventId} onChange={(event) => setFilter('eventId', event.target.value)}>
              <option value="">All seminars</option>
              {events.map((event) => (
                <option key={event.id} value={event.id}>
                  {event.title}
                </option>
              ))}
            </select>
          </label>
          <label>
            Venue
            <select value={filters.venue} onChange={(event) => setFilter('venue', event.target.value)}>
              <option value="">All venues</option>
              {venues.map((venue) => (
                <option key={venue} value={venue}>
                  {venue}
                </option>
              ))}
            </select>
          </label>
          <label>
            City
            <select value={filters.city} onChange={(event) => setFilter('city', event.target.value)}>
              <option value="">All cities</option>
              {cities.map((city) => (
                <option key={city} value={city}>
                  {city}
                </option>
              ))}
            </select>
          </label>
          {filtersActive ? (
            <button type="button" className="seminar-admin__btn" onClick={clearFilters}>
              Clear
            </button>
          ) : null}
        </form>

        <p className="seminar-admin__count">
          {registrations.length === 0
            ? 'No registrations yet.'
            : `Showing ${filtered.length} of ${registrations.length}`}
        </p>

        {registrations.length === 0 ? (
          <p className="seminar-admin__empty">When someone submits the registration form, their details appear here.</p>
        ) : filtered.length === 0 ? (
          <p className="seminar-admin__empty">No registrations match these filters.</p>
        ) : (
          <div className="seminar-admin__sheet">
            <div className="seminar-admin__sheet-head" aria-hidden="true">
              <span>Person</span>
              <span>Seminar</span>
              <span>Venue</span>
              <span>City</span>
              <span>Details</span>
            </div>
            <ul className="seminar-admin__people">
              {filtered.map((item) => {
                const open = openRegistrationId === item.id;
                const remarkOpen = remarkRegistrationId === item.id;
                const venue = venueFor(item, events);
                return (
                  <li key={item.id} className={item.status === 'disabled' ? 'is-disabled' : ''}>
                    <div className="seminar-admin__sheet-row">
                      <div>
                        <strong>{item.fullName}</strong>
                        <span>{item.mobile}</span>
                        <span>{formatSubmitted(item.createdAt)}</span>
                      </div>
                      <div>
                        <div>{item.eventTitle || 'General registration'}</div>
                        {seminarDate(item, events) ? (
                          <span>{formatEventDate(seminarDate(item, events))}</span>
                        ) : null}
                      </div>
                      <div>{venue || '—'}</div>
                      <div>{item.city}</div>
                      <div className="seminar-admin__row-actions">
                        <button
                          type="button"
                          className={`seminar-admin__btn${open && editingRegistrationId !== item.id ? ' seminar-admin__btn--primary' : ''}`}
                          aria-expanded={open}
                          onClick={() => {
                            setOpenRegistrationId(open ? null : item.id);
                            setEditingRegistrationId(null);
                          }}
                        >
                          {open ? 'Hide' : 'View'}
                        </button>
                        <button
                          type="button"
                          className={`seminar-admin__btn${editingRegistrationId === item.id ? ' seminar-admin__btn--primary' : ''}`}
                          onClick={() => {
                            setOpenRegistrationId(item.id);
                            startEditRegistration(item);
                          }}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          className="seminar-admin__btn seminar-admin__btn--danger"
                          disabled={busyId === `reg-${item.id}`}
                          onClick={() => removeRegistration(item)}
                        >
                          Delete
                        </button>
                        <button
                          type="button"
                          className={`seminar-admin__btn${remarkOpen ? ' seminar-admin__btn--primary' : ''}`}
                          aria-expanded={remarkOpen}
                          onClick={() => setRemarkRegistrationId(remarkOpen ? null : item.id)}
                        >
                          Remarks
                        </button>
                      </div>
                    </div>

                    {open && editingRegistrationId === item.id ? (
                      <form className="seminar-admin__edit" onSubmit={saveRegistration}>
                        <label>
                          Seminar
                          <select name="eventId" value={registrationDraft.eventId} onChange={updateDraft}>
                            <option value="">General registration</option>
                            {events.map((event) => (
                              <option key={event.id} value={event.id}>
                                {event.title}
                              </option>
                            ))}
                          </select>
                        </label>
                        <label>
                          Full name
                          <input name="fullName" value={registrationDraft.fullName} onChange={updateDraft} required />
                        </label>
                        <label>
                          Mobile
                          <input
                            name="mobile"
                            type="tel"
                            inputMode="numeric"
                            pattern="[0-9]{10}"
                            value={tenDigitMobile(registrationDraft.mobile)}
                            onChange={updateDraft}
                            required
                          />
                        </label>
                        <label>
                          Email
                          <input name="email" type="email" value={registrationDraft.email} onChange={updateDraft} required />
                        </label>
                        <label>
                          City
                          <input name="city" value={registrationDraft.city} onChange={updateDraft} required />
                        </label>
                        <label>
                          State
                          <input name="state" value={registrationDraft.state} onChange={updateDraft} required />
                        </label>
                        <label>
                          Occupation
                          <select name="occupation" value={registrationDraft.occupation} onChange={updateDraft} required>
                            {seminarContent.occupations.map((option) => (
                              <option key={option.value} value={option.value}>
                                {option.label}
                              </option>
                            ))}
                          </select>
                        </label>
                        <label>
                          Experience
                          <select name="experience" value={registrationDraft.experience} onChange={updateDraft} required>
                            {seminarContent.experience.map((option) => (
                              <option key={option.value} value={option.value}>
                                {option.label}
                              </option>
                            ))}
                          </select>
                        </label>
                        <label>
                          Focus area
                          <select name="focusArea" value={registrationDraft.focusArea} onChange={updateDraft} required>
                            {seminarContent.focusAreas.map((option) => (
                              <option key={option.value} value={option.value}>
                                {option.label}
                              </option>
                            ))}
                          </select>
                        </label>
                        <label className="seminar-admin__span">
                          Expectation
                          <textarea name="expectation" value={registrationDraft.expectation} onChange={updateDraft} required rows={3} />
                        </label>
                        <div className="seminar-admin__actions">
                          <button type="submit" className="seminar-admin__btn seminar-admin__btn--primary" disabled={busyId === `reg-${item.id}`}>
                            Save
                          </button>
                          <button type="button" className="seminar-admin__btn" onClick={() => setEditingRegistrationId(null)}>
                            Cancel
                          </button>
                        </div>
                      </form>
                    ) : null}

                    {open && editingRegistrationId !== item.id ? (
                      <div className="seminar-admin__record">
                        {registrationGroups(item, events).map((group) => (
                          <div key={group.title} className="seminar-admin__group">
                            <h4>{group.title}</h4>
                            <dl className="seminar-admin__details">
                              {group.rows.map(([label, value]) => (
                                <div key={label}>
                                  <dt>{label}</dt>
                                  <dd>{value || '—'}</dd>
                                </div>
                              ))}
                            </dl>
                          </div>
                        ))}
                        <div className="seminar-admin__actions">
                          <button type="button" className="seminar-admin__btn" onClick={() => startEditRegistration(item)}>
                            Edit
                          </button>
                          {item.status === 'disabled' ? (
                            <button type="button" className="seminar-admin__btn" onClick={() => setRegistrationStatus(item, 'active')} disabled={busyId === `reg-${item.id}`}>
                              Enable
                            </button>
                          ) : (
                            <button type="button" className="seminar-admin__btn" onClick={() => setRegistrationStatus(item, 'disabled')} disabled={busyId === `reg-${item.id}`}>
                              Disable
                            </button>
                          )}
                          <button type="button" className="seminar-admin__btn seminar-admin__btn--danger" onClick={() => removeRegistration(item)}>
                            Delete
                          </button>
                        </div>
                      </div>
                    ) : null}

                    {remarkOpen ? (
                      <RemarkEditor
                        item={item}
                        onSaved={(registration) => {
                          setRegistrations((current) =>
                            current.map((row) => (row.id === registration.id ? registration : row)),
                          );
                          flash('Remark saved.');
                        }}
                      />
                    ) : null}
                  </li>
                );
              })}
            </ul>
          </div>
        )}
      </section>
    </div>
  );
}
