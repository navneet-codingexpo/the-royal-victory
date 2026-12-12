import { useEffect, useState } from 'react';
import { successContent } from '../content/success';
import { adminFetch } from '../utils/auth';
import './AchieversAdmin.css';

const EMPTY_FORM = { name: '', designation: '' };

function groupNotes(group) {
  return group.notes || (group.note ? [group.note] : []);
}

export default function AchieversAdmin() {
  const groups = successContent.championGroups;
  const [people, setPeople] = useState([]);
  const [status, setStatus] = useState('loading');
  const [openId, setOpenId] = useState('');
  const [form, setForm] = useState(EMPTY_FORM);
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  async function loadPeople() {
    const response = await adminFetch('/api/admin/achievers/people');
    const data = await response.json();
    if (!response.ok || !data.ok) {
      throw new Error(data.message || 'Unable to load achievers.');
    }
    setPeople(data.people);
  }

  useEffect(() => {
    let cancelled = false;
    loadPeople()
      .catch((loadError) => {
        if (!cancelled) setError(loadError.message);
      })
      .finally(() => {
        if (!cancelled) setStatus('ready');
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!file) {
      setPreview('');
      return undefined;
    }
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  function openForm(categoryId) {
    setOpenId(categoryId);
    setForm(EMPTY_FORM);
    setFile(null);
    setError('');
    setMessage('');
  }

  function updateField(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  async function publishPerson(event) {
    event.preventDefault();
    setError('');
    setMessage('');
    if (form.name.trim().length < 2) {
      setError('Enter the person’s name.');
      return;
    }
    if (form.designation.trim().length < 2) {
      setError('Enter the designation.');
      return;
    }
    if (!file) {
      setError('Choose a photo.');
      return;
    }
    const body = new FormData();
    body.append('categoryId', openId);
    body.append('name', form.name.trim());
    body.append('designation', form.designation.trim());
    body.append('image', file);
    setSaving(true);
    try {
      const response = await adminFetch('/api/admin/achievers/people', { method: 'POST', body });
      const data = await response.json();
      if (!response.ok || !data.ok) throw new Error(data.message || 'Unable to publish this achiever.');
      setPeople((current) => [...current, data.person]);
      setForm(EMPTY_FORM);
      setFile(null);
      setOpenId('');
      const group = groups.find((item) => item.id === data.person.categoryId);
      setMessage(`${data.person.name} is now in ${group?.title || 'that recognition'}.`);
    } catch (saveError) {
      setError(saveError.message);
    } finally {
      setSaving(false);
    }
  }

  async function setStatusFor(person, nextStatus) {
    setError('');
    setMessage('');
    const response = await adminFetch(`/api/admin/achievers/people/${person.id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status: nextStatus }),
    });
    const data = await response.json();
    if (!response.ok || !data.ok) {
      setError(data.message || 'Unable to update this achiever.');
      return;
    }
    setPeople((current) => current.map((item) => (item.id === person.id ? data.person : item)));
  }

  async function removePerson(person) {
    if (!window.confirm(`Remove ${person.name} from this recognition?`)) return;
    setError('');
    setMessage('');
    const response = await adminFetch(`/api/admin/achievers/people/${person.id}`, { method: 'DELETE' });
    const data = await response.json();
    if (!response.ok || !data.ok) {
      setError(data.message || 'Unable to remove this achiever.');
      return;
    }
    setPeople((current) => current.filter((item) => item.id !== person.id));
    setMessage(`${person.name} was removed from Success & Recognition.`);
  }

  return (
    <div className="achievers-admin">
      <p className="achievers-admin__intro">
        Add a photo, name, and designation for each person. They appear in the matching recognition
        on Success &amp; Recognition.
      </p>
      <p className="achievers-admin__size-note">
        Best photo size for the website: <strong>800 × 800 px</strong> (square). JPG, PNG, or WebP
        up to 5 MB. Photos show as a circle on Success &amp; Recognition, so keep the face near the
        centre.
      </p>
      {message ? <p className="achievers-admin__banner">{message}</p> : null}
      {error ? <p className="achievers-admin__banner achievers-admin__banner--error">{error}</p> : null}
      {status === 'loading' ? <p className="achievers-admin__status">Loading achievers…</p> : null}

      {groups.map((group) => {
        const posted = people.filter((person) => person.categoryId === group.id);
        const notes = groupNotes(group);
        const formOpen = openId === group.id;
        return (
          <section key={group.id} className="achievers-admin__group">
            <header>
              <div>
                <h2>{group.title}</h2>
                {notes.map((line) => (
                  <p key={line}>{line}</p>
                ))}
              </div>
              <button type="button" className="achievers-admin__primary" onClick={() => openForm(group.id)}>
                Add person
              </button>
            </header>

            {formOpen ? (
              <form className="achievers-admin__form" onSubmit={publishPerson}>
                <label>
                  Name
                  <input name="name" value={form.name} onChange={updateField} maxLength={80} required />
                </label>
                <label>
                  Designation
                  <input
                    name="designation"
                    value={form.designation}
                    onChange={updateField}
                    maxLength={80}
                    required
                  />
                </label>
                <label>
                  Photo
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/gif"
                    onChange={(event) => setFile(event.target.files?.[0] || null)}
                  />
                  <span className="achievers-admin__hint">Use 800 × 800 px for the clearest circle crop.</span>
                </label>
                {preview ? <img className="achievers-admin__preview" src={preview} alt="" /> : null}
                <div className="achievers-admin__actions">
                  <button type="submit" className="achievers-admin__primary" disabled={saving}>
                    {saving ? 'Publishing…' : 'Publish'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setOpenId('');
                      setFile(null);
                    }}
                  >
                    Cancel
                  </button>
                </div>
              </form>
            ) : null}

            {posted.length === 0 ? (
              <p className="achievers-admin__status">No one has been posted in this recognition yet.</p>
            ) : (
              <ul className="achievers-admin__people">
                {posted.map((person) => (
                  <li key={person.id} className={person.status === 'disabled' ? 'is-hidden' : ''}>
                    <img src={person.image} alt="" />
                    <div>
                      <strong>{person.name}</strong>
                      <span>{person.designation}</span>
                      {person.status === 'disabled' ? <em>Hidden</em> : null}
                      <div className="achievers-admin__actions">
                        <button
                          type="button"
                          onClick={() =>
                            setStatusFor(person, person.status === 'disabled' ? 'published' : 'disabled')
                          }
                        >
                          {person.status === 'disabled' ? 'Show' : 'Hide'}
                        </button>
                        <button type="button" onClick={() => removePerson(person)}>
                          Delete
                        </button>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        );
      })}
    </div>
  );
}
