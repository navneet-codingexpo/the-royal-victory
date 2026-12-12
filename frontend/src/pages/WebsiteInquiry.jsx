import { useEffect, useMemo, useState } from 'react';
import { joinContent } from '../content/join';
import { adminFetch } from '../utils/auth';
import { exportCsv } from '../utils/exportCsv';

const TYPE_LABELS = {
  'contact-team': 'Contact Team',
  'join-our-team': 'Join Our Team',
  'request-introduction': 'Request an Introduction',
  'pan-india-events': 'Pan-India Events',
  support: 'Support',
};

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

function typeLabel(value) {
  return TYPE_LABELS[value] || value || 'Enquiry';
}

function optionLabel(options, value) {
  return options.find((option) => option.value === value)?.label || value || '—';
}

function LeadEditor({ item, onSaved }) {
  const [remark, setRemark] = useState(item.remark || '');
  const [saving, setSaving] = useState(false);
  const [note, setNote] = useState('');

  useEffect(() => {
    setRemark(item.remark || '');
  }, [item.id, item.remark]);

  async function save(patch) {
    setSaving(true);
    setNote('');
    try {
      const response = await adminFetch(`/api/admin/inquiries/${item.id}`, {
        method: 'PATCH',
        body: JSON.stringify(patch),
      });
      const data = await response.json();
      if (!response.ok || !data.ok || !data.inquiry) {
        setNote(data.message || 'Unable to save this lead.');
        return;
      }
      onSaved(data.inquiry);
      setNote('Saved.');
    } catch {
      setNote('Unable to save this lead.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="inquiry-admin__lead">
      <label>
        Lead
        <select
          value={item.leadStatus}
          disabled={saving}
          onChange={(event) => save({ leadStatus: event.target.value })}
        >
          <option value="new">New</option>
          <option value="lead">Lead</option>
        </select>
      </label>
      <label>
        Remark
        <textarea
          value={remark}
          maxLength={2000}
          placeholder="Add a note for the team"
          onChange={(event) => setRemark(event.target.value)}
        />
      </label>
      <div className="inquiry-admin__lead-actions">
        <button type="button" className="inquiry-admin__btn" disabled={saving} onClick={() => save({ remark })}>
          {saving ? 'Saving…' : 'Save remark'}
        </button>
        {note ? <span>{note}</span> : null}
      </div>
    </div>
  );
}

export default function WebsiteInquiry() {
  const [inquiries, setInquiries] = useState([]);
  const [status, setStatus] = useState('loading');
  const [query, setQuery] = useState('');
  const [type, setType] = useState('');
  const [lead, setLead] = useState('');
  const [openId, setOpenId] = useState(null);

  useEffect(() => {
    let cancelled = false;

    adminFetch('/api/admin/inquiries')
      .then((response) => response.json())
      .then((data) => {
        if (cancelled) return;
        if (!data?.ok || !Array.isArray(data.inquiries)) {
          setStatus('error');
          return;
        }
        setInquiries(data.inquiries);
        setStatus('ready');
      })
      .catch(() => {
        if (!cancelled) setStatus('error');
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const types = useMemo(() => {
    const seen = new Set(['join-our-team', ...inquiries.map((item) => item.enquiryType).filter(Boolean)]);
    return [...seen];
  }, [inquiries]);

  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return inquiries.filter((item) => {
      if (type && item.enquiryType !== type) return false;
      if (lead && item.leadStatus !== lead) return false;
      if (!needle) return true;
      const details = item.details
        ? [
            item.details.city,
            item.details.state,
            item.details.education,
            item.details.companyName,
            optionLabel(joinContent.occupations, item.details.occupation),
            optionLabel(joinContent.interest, item.details.interest),
          ]
        : [];
      return [item.name, item.email, item.phone, item.message, item.remark, typeLabel(item.enquiryType), ...details]
        .join(' ')
        .toLowerCase()
        .includes(needle);
    });
  }, [inquiries, query, type, lead]);

  function replaceInquiry(next) {
    setInquiries((current) => current.map((item) => (item.id === next.id ? next : item)));
  }

  if (status === 'loading') {
    return <p className="inquiry-admin__status">Loading website inquiries…</p>;
  }

  if (status === 'error') {
    return (
      <p className="inquiry-admin__status">
        Website inquiries could not be loaded. Refresh the page and try again.
      </p>
    );
  }

  return (
    <div className="inquiry-admin">
      <section className="inquiry-admin__directory" aria-label="Website inquiries">
        <div className="inquiry-admin__toolbar">
          <p className="inquiry-admin__count">
            Showing {visible.length} of {inquiries.length}
          </p>
          <button
            type="button"
            className="inquiry-admin__btn inquiry-admin__btn--primary"
            disabled={visible.length === 0}
            onClick={() => {
              exportCsv(
                'website-inquiries',
                [
                  { label: 'Received', value: (row) => formatSubmitted(row.createdAt) },
                  { label: 'Name', value: (row) => row.name },
                  { label: 'Email', value: (row) => row.email },
                  { label: 'Phone', value: (row) => row.phone || '' },
                  { label: 'Source', value: (row) => (row.source === 'join' ? 'Join our team' : 'Contact') },
                  { label: 'Enquiry', value: (row) => typeLabel(row.enquiryType) },
                  { label: 'Message', value: (row) => row.message || '' },
                  { label: 'City', value: (row) => row.details?.city || '' },
                  { label: 'State', value: (row) => row.details?.state || '' },
                  { label: 'Education', value: (row) => row.details?.education || '' },
                  {
                    label: 'Occupation',
                    value: (row) =>
                      row.details ? optionLabel(joinContent.occupations, row.details.occupation) : '',
                  },
                  {
                    label: 'Experience',
                    value: (row) =>
                      row.details ? optionLabel(joinContent.experience, row.details.experience) : '',
                  },
                  { label: 'Company', value: (row) => row.details?.companyName || '' },
                  {
                    label: 'AWPL',
                    value: (row) =>
                      row.details ? optionLabel(joinContent.awareness, row.details.awplAwareness) : '',
                  },
                  {
                    label: 'Interest',
                    value: (row) =>
                      row.details ? optionLabel(joinContent.interest, row.details.interest) : '',
                  },
                  { label: 'Lead', value: (row) => (row.leadStatus === 'lead' ? 'Lead' : 'New') },
                  { label: 'Remark', value: (row) => row.remark || '' },
                ],
                visible,
              );
            }}
          >
            Export
          </button>
        </div>

        <div className="inquiry-admin__filters">
          <label>
            Search
            <input
              type="search"
              value={query}
              placeholder="Name, email, or message"
              onChange={(event) => setQuery(event.target.value)}
            />
          </label>
          <label>
            Enquiry
            <select value={type} onChange={(event) => setType(event.target.value)}>
              <option value="">All enquiries</option>
              {types.map((item) => (
                <option key={item} value={item}>
                  {typeLabel(item)}
                </option>
              ))}
            </select>
          </label>
          <label>
            Lead
            <select value={lead} onChange={(event) => setLead(event.target.value)}>
              <option value="">All</option>
              <option value="new">New</option>
              <option value="lead">Lead</option>
            </select>
          </label>
        </div>

        {visible.length === 0 ? (
          <p className="inquiry-admin__empty">
            {inquiries.length === 0
              ? 'No website inquiries yet. Contact messages and Join our team registrations will appear here.'
              : 'No inquiries match these filters.'}
          </p>
        ) : (
          <ul className="inquiry-admin__list">
            {visible.map((item) => {
              const open = openId === item.id;
              return (
                <li key={item.id}>
                  <div className="inquiry-admin__summary">
                    <div>
                      <strong>{item.name}</strong>
                      <span>{typeLabel(item.enquiryType)}</span>
                      <span>{formatSubmitted(item.createdAt)}</span>
                      {item.leadStatus === 'lead' ? <em className="inquiry-admin__badge">Lead</em> : null}
                    </div>
                    <button
                      type="button"
                      className="inquiry-admin__btn"
                      aria-expanded={open}
                      onClick={() => setOpenId(open ? null : item.id)}
                    >
                      {open ? 'Hide' : 'View'}
                    </button>
                  </div>
                  {open ? (
                    <>
                    <dl className="inquiry-admin__details">
                      <div>
                        <dt>Name</dt>
                        <dd>{item.name}</dd>
                      </div>
                      <div>
                        <dt>Email</dt>
                        <dd>
                          <a href={`mailto:${item.email}`}>{item.email}</a>
                        </dd>
                      </div>
                      <div>
                        <dt>Phone</dt>
                        <dd>{item.phone || '—'}</dd>
                      </div>
                      <div>
                        <dt>Enquiry</dt>
                        <dd>{typeLabel(item.enquiryType)}</dd>
                      </div>
                      <div>
                        <dt>Received</dt>
                        <dd>{formatSubmitted(item.createdAt)}</dd>
                      </div>
                      {item.details ? (
                        <>
                          <div>
                            <dt>City</dt>
                            <dd>{item.details.city}</dd>
                          </div>
                          <div>
                            <dt>State</dt>
                            <dd>{item.details.state}</dd>
                          </div>
                          <div>
                            <dt>Education</dt>
                            <dd>{item.details.education}</dd>
                          </div>
                          <div>
                            <dt>Occupation</dt>
                            <dd>{optionLabel(joinContent.occupations, item.details.occupation)}</dd>
                          </div>
                          <div>
                            <dt>Experience</dt>
                            <dd>{optionLabel(joinContent.experience, item.details.experience)}</dd>
                          </div>
                          <div>
                            <dt>Company</dt>
                            <dd>{item.details.companyName || '—'}</dd>
                          </div>
                          <div>
                            <dt>AWPL</dt>
                            <dd>{optionLabel(joinContent.awareness, item.details.awplAwareness)}</dd>
                          </div>
                          <div>
                            <dt>Interest</dt>
                            <dd>{optionLabel(joinContent.interest, item.details.interest)}</dd>
                          </div>
                        </>
                      ) : (
                        <div>
                          <dt>Message</dt>
                          <dd>{item.message}</dd>
                        </div>
                      )}
                      {item.remark ? (
                        <div>
                          <dt>Remark</dt>
                          <dd>{item.remark}</dd>
                        </div>
                      ) : null}
                    </dl>
                    <LeadEditor item={item} onSaved={replaceInquiry} />
                    </>
                  ) : null}
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
