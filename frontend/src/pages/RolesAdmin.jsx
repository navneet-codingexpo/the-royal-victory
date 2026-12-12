import { useEffect, useState } from 'react';
import { adminFetch } from '../utils/auth';
import './RolesAdmin.css';

const ROLE_OPTIONS = [
  { value: 'seminar', label: 'Seminar lead' },
  { value: 'inquiry', label: 'Website Inquiry lead' },
  { value: 'both', label: 'Seminar + Website Inquiry' },
];

const EMPTY_FORM = {
  name: '',
  email: '',
  password: '',
  role: 'both',
};

function roleLabel(role) {
  return ROLE_OPTIONS.find((option) => option.value === role)?.label || role;
}

export default function RolesAdmin() {
  const [leads, setLeads] = useState([]);
  const [status, setStatus] = useState('loading');
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState('');
  const [editDraft, setEditDraft] = useState(null);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  async function loadLeads() {
    const response = await adminFetch('/api/admin/leads');
    const data = await response.json();
    if (!response.ok || !data.ok) {
      throw new Error(data.message || 'Unable to load lead users.');
    }
    setLeads(data.leads);
  }

  useEffect(() => {
    let cancelled = false;
    loadLeads()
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

  function updateForm(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  function updateDraft(event) {
    const { name, value } = event.target;
    setEditDraft((current) => ({ ...current, [name]: value }));
  }

  async function addLead(event) {
    event.preventDefault();
    setSaving(true);
    setError('');
    setMessage('');
    try {
      const response = await adminFetch('/api/admin/leads', {
        method: 'POST',
        body: JSON.stringify(form),
      });
      const data = await response.json();
      if (!response.ok || !data.ok) {
        throw new Error(data.message || 'Unable to add this lead user.');
      }
      setLeads((current) => [data.lead, ...current]);
      setForm(EMPTY_FORM);
      setMessage(`${data.lead.name} can now sign in as ${roleLabel(data.lead.role)}.`);
    } catch (saveError) {
      setError(saveError.message);
    } finally {
      setSaving(false);
    }
  }

  function startEdit(lead) {
    setEditingId(lead.id);
    setEditDraft({
      name: lead.name,
      email: lead.email,
      role: lead.role,
      password: '',
    });
    setError('');
    setMessage('');
  }

  async function saveLead(event) {
    event.preventDefault();
    setSaving(true);
    setError('');
    setMessage('');
    try {
      const body = {
        name: editDraft.name,
        email: editDraft.email,
        role: editDraft.role,
      };
      if (editDraft.password.trim()) {
        body.password = editDraft.password;
      }
      const response = await adminFetch(`/api/admin/leads/${editingId}`, {
        method: 'PATCH',
        body: JSON.stringify(body),
      });
      const data = await response.json();
      if (!response.ok || !data.ok) {
        throw new Error(data.message || 'Unable to update this lead user.');
      }
      setLeads((current) => current.map((item) => (item.id === data.lead.id ? data.lead : item)));
      setEditingId('');
      setEditDraft(null);
      setMessage(`${data.lead.name} was updated.`);
    } catch (saveError) {
      setError(saveError.message);
    } finally {
      setSaving(false);
    }
  }

  async function removeLead(lead) {
    if (!window.confirm(`Remove ${lead.name} from Lead Management?`)) return;
    setError('');
    setMessage('');
    const response = await adminFetch(`/api/admin/leads/${lead.id}`, { method: 'DELETE' });
    const data = await response.json();
    if (!response.ok || !data.ok) {
      setError(data.message || 'Unable to remove this lead user.');
      return;
    }
    setLeads((current) => current.filter((item) => item.id !== lead.id));
    if (editingId === lead.id) {
      setEditingId('');
      setEditDraft(null);
    }
    setMessage(`${lead.name} was removed.`);
  }

  return (
    <div className="roles-admin">
      <section className="roles-admin__panel">
        <div className="roles-admin__head">
          <h2>Lead Management</h2>
          <p>Add users who can sign in for Seminar, Website Inquiry, or both.</p>
        </div>

        {message ? <p className="roles-admin__banner">{message}</p> : null}
        {error ? <p className="roles-admin__banner roles-admin__banner--error">{error}</p> : null}

        <form className="roles-admin__form" onSubmit={addLead}>
          <label>
            Name
            <input name="name" value={form.name} onChange={updateForm} maxLength={80} required />
          </label>
          <label>
            Email
            <input
              name="email"
              type="email"
              value={form.email}
              onChange={updateForm}
              maxLength={120}
              required
            />
          </label>
          <label>
            Password
            <input
              name="password"
              type="password"
              value={form.password}
              onChange={updateForm}
              minLength={8}
              maxLength={128}
              required
            />
          </label>
          <label>
            Role
            <select name="role" value={form.role} onChange={updateForm} required>
              {ROLE_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>
          <button type="submit" className="roles-admin__primary" disabled={saving}>
            {saving && !editingId ? 'Adding…' : 'Add user'}
          </button>
        </form>
      </section>

      <section className="roles-admin__panel" aria-label="Lead users">
        <div className="roles-admin__head">
          <h2>Lead users</h2>
          <p>These accounts can open only the section matching their role.</p>
        </div>

        {status === 'loading' ? <p className="roles-admin__status">Loading lead users…</p> : null}

        {status === 'ready' && leads.length === 0 ? (
          <p className="roles-admin__status">No lead users yet.</p>
        ) : null}

        {leads.length > 0 ? (
          <ul className="roles-admin__list">
            {leads.map((lead) => (
              <li key={lead.id}>
                {editingId === lead.id ? (
                  <form className="roles-admin__edit" onSubmit={saveLead}>
                    <label>
                      Name
                      <input name="name" value={editDraft.name} onChange={updateDraft} required />
                    </label>
                    <label>
                      Email
                      <input
                        name="email"
                        type="email"
                        value={editDraft.email}
                        onChange={updateDraft}
                        required
                      />
                    </label>
                    <label>
                      New password
                      <input
                        name="password"
                        type="password"
                        value={editDraft.password}
                        onChange={updateDraft}
                        minLength={8}
                        placeholder="Leave blank to keep"
                      />
                    </label>
                    <label>
                      Role
                      <select name="role" value={editDraft.role} onChange={updateDraft} required>
                        {ROLE_OPTIONS.map((option) => (
                          <option key={option.value} value={option.value}>
                            {option.label}
                          </option>
                        ))}
                      </select>
                    </label>
                    <div className="roles-admin__actions">
                      <button type="submit" className="roles-admin__primary" disabled={saving}>
                        {saving ? 'Saving…' : 'Save'}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setEditingId('');
                          setEditDraft(null);
                        }}
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                ) : (
                  <div className="roles-admin__row">
                    <div>
                      <strong>{lead.name}</strong>
                      <span>{lead.email}</span>
                      <em>{roleLabel(lead.role)}</em>
                    </div>
                    <div className="roles-admin__actions">
                      <button type="button" onClick={() => startEdit(lead)}>
                        Edit
                      </button>
                      <button type="button" onClick={() => removeLead(lead)}>
                        Remove
                      </button>
                    </div>
                  </div>
                )}
              </li>
            ))}
          </ul>
        ) : null}
      </section>
    </div>
  );
}
