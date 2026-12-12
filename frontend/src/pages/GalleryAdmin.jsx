import { useEffect, useRef, useState } from 'react';
import { adminFetch } from '../utils/auth';
import './GalleryAdmin.css';

const MAX_PHOTOS = 40;

function fileStamp(file) {
  return `${file.name}:${file.size}:${file.lastModified}`;
}

export default function GalleryAdmin() {
  const fileInputRef = useRef(null);
  const batchKey = useRef(0);
  const [photos, setPhotos] = useState([]);
  const [categories, setCategories] = useState([]);
  const [status, setStatus] = useState('loading');
  const [categoryId, setCategoryId] = useState('');
  const [categoryName, setCategoryName] = useState('');
  const [files, setFiles] = useState([]);
  const [dragging, setDragging] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const selectedCategory = categories.find((category) => category.id === categoryId);

  async function loadGallery() {
    const [photoResponse, categoryResponse] = await Promise.all([
      adminFetch('/api/admin/gallery/photos'),
      adminFetch('/api/admin/gallery/categories'),
    ]);
    const photoData = await photoResponse.json();
    const categoryData = await categoryResponse.json();
    if (!photoResponse.ok || !photoData.ok || !categoryResponse.ok || !categoryData.ok) {
      throw new Error(photoData.message || categoryData.message || 'Unable to load the gallery.');
    }
    setPhotos(photoData.photos);
    setCategories(categoryData.categories);
  }

  useEffect(() => {
    let cancelled = false;
    loadGallery()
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

  const filesRef = useRef(files);
  filesRef.current = files;
  useEffect(() => {
    return () => filesRef.current.forEach((item) => URL.revokeObjectURL(item.url));
  }, []);

  function releaseFiles(items) {
    items.forEach((item) => URL.revokeObjectURL(item.url));
  }

  function addFiles(list) {
    const incoming = Array.from(list || []).filter((file) => /^image\/(jpeg|png|webp|gif)$/.test(file.type));
    if (!incoming.length) {
      setError('Use JPG, PNG, WEBP, or GIF photos.');
      return;
    }
    setError('');
    let overflow = false;
    setFiles((current) => {
      const seen = new Set(current.map((item) => fileStamp(item.file)));
      const next = [...current];
      incoming.forEach((file) => {
        const stamp = fileStamp(file);
        if (seen.has(stamp)) return;
        if (next.length >= MAX_PHOTOS) {
          overflow = true;
          return;
        }
        seen.add(stamp);
        batchKey.current += 1;
        next.push({
          key: `${stamp}-${batchKey.current}`,
          file,
          url: URL.createObjectURL(file),
        });
      });
      return next;
    });
    if (overflow) {
      setError(`You can publish ${MAX_PHOTOS} photos at a time. Publish this batch, then add the rest.`);
    }
  }

  function chooseFiles(event) {
    addFiles(event.target.files);
    event.target.value = '';
  }

  function removeQueued(key) {
    setFiles((current) => {
      const item = current.find((entry) => entry.key === key);
      if (item) URL.revokeObjectURL(item.url);
      return current.filter((entry) => entry.key !== key);
    });
  }

  function clearQueue() {
    setFiles((current) => {
      releaseFiles(current);
      return [];
    });
  }

  function openPicker(nextCategoryId) {
    if (nextCategoryId) setCategoryId(nextCategoryId);
    fileInputRef.current?.click();
  }

  async function addCategory(event) {
    event.preventDefault();
    setError('');
    setMessage('');
    const name = categoryName.trim();
    if (name.length < 2) {
      setError('Enter a category name first.');
      return;
    }
    setSaving(true);
    try {
      const response = await adminFetch('/api/admin/gallery/categories', {
        method: 'POST',
        body: JSON.stringify({ name }),
      });
      const data = await response.json();
      if (!response.ok || !data.ok) throw new Error(data.message || 'Unable to add that category.');
      setCategoryName('');
      setCategoryId(data.category.id);
      setMessage(`“${data.category.name}” is ready. Add every photo that belongs to it, then publish.`);
      await loadGallery();
      setCategoryId(data.category.id);
    } catch (saveError) {
      setError(saveError.message);
    } finally {
      setSaving(false);
    }
  }

  async function publishPhotos(event) {
    event.preventDefault();
    setError('');
    setMessage('');
    if (!categoryId) {
      setError('Choose a category, or add one before publishing.');
      return;
    }
    if (!files.length) {
      setError('Add at least one photo.');
      return;
    }
    const count = files.length;
    const body = new FormData();
    body.append('categoryId', categoryId);
    files.forEach((item) => body.append('images', item.file));
    setSaving(true);
    try {
      const response = await adminFetch('/api/admin/gallery/photos', { method: 'POST', body });
      const data = await response.json();
      if (!response.ok || !data.ok) throw new Error(data.message || 'Unable to publish these photos.');
      setPhotos(data.photos);
      clearQueue();
      const label = categories.find((item) => item.id === categoryId)?.name || 'that category';
      setMessage(
        count === 1
          ? `Published 1 photo under ${label}.`
          : `Published ${count} photos under ${label}. They are in Moments from our community.`,
      );
    } catch (saveError) {
      setError(saveError.message);
    } finally {
      setSaving(false);
    }
  }

  async function setStatusFor(photo, nextStatus) {
    setError('');
    setMessage('');
    const response = await adminFetch(`/api/admin/gallery/photos/${photo.id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status: nextStatus }),
    });
    const data = await response.json();
    if (!response.ok || !data.ok) {
      setError(data.message || 'Unable to update this photo.');
      return;
    }
    setPhotos((current) => current.map((item) => (item.id === photo.id ? data.photo : item)));
  }

  async function removePhoto(photo) {
    if (!window.confirm(`Remove this photo from ${photo.caption}?`)) return;
    setError('');
    setMessage('');
    const response = await adminFetch(`/api/admin/gallery/photos/${photo.id}`, { method: 'DELETE' });
    const data = await response.json();
    if (!response.ok || !data.ok) {
      setError(data.message || 'Unable to remove this photo.');
      return;
    }
    setPhotos((current) => current.filter((item) => item.id !== photo.id));
    setMessage('Photo removed from Moments from our community.');
  }

  const groups = categories
    .map((category) => ({
      ...category,
      photos: photos.filter((photo) => photo.category === category.id),
    }))
    .filter((group) => group.photos.length > 0);

  return (
    <div className="gallery-admin">
      {message ? <p className="gallery-admin__banner">{message}</p> : null}
      {error ? <p className="gallery-admin__banner gallery-admin__banner--error">{error}</p> : null}

      <form className="gallery-admin__categories" onSubmit={addCategory}>
        <div>
          <h2>Categories</h2>
          <p>Create the category once. Every photo you add next is published under it.</p>
        </div>
        <div className="gallery-admin__add">
          <input
            value={categoryName}
            onChange={(event) => setCategoryName(event.target.value)}
            placeholder="New category"
            aria-label="New category"
            list="gallery-category-names"
            maxLength={40}
          />
          <datalist id="gallery-category-names">
            {categories.map((category) => (
              <option key={category.id} value={category.name} />
            ))}
          </datalist>
          <button type="submit" disabled={saving}>
            Add category
          </button>
        </div>
        {categories.length ? (
          <ul className="gallery-admin__chips">
            {categories.map((category) => {
              const count = photos.filter((photo) => photo.category === category.id).length;
              return (
                <li key={category.id}>
                  <button
                    type="button"
                    className={category.id === categoryId ? 'is-selected' : ''}
                    onClick={() => setCategoryId(category.id)}
                  >
                    {category.name}
                    {count ? <span>{count}</span> : null}
                  </button>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="gallery-admin__status">No categories yet.</p>
        )}
      </form>

      <form className="gallery-admin__composer" onSubmit={publishPhotos}>
        <div className="gallery-admin__composer-head">
          <h2>Publish photos</h2>
          <p>
            Choose one category, then add as many photos as you need. The whole batch uses that
            category in Moments from our community.
          </p>
          <p className="gallery-admin__size-note">
            Best size for the website: <strong>1200 × 900 px</strong> (4:3 landscape). JPG, PNG, or
            WebP up to 5 MB. Photos are cropped to 4:3 on the homepage and Events &amp; Media pages.
          </p>
        </div>
        <label>
          Category
          <select value={categoryId} onChange={(event) => setCategoryId(event.target.value)} required>
            <option value="">Choose a category</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
        </label>

        <div
          className={`gallery-admin__drop${dragging ? ' is-dragging' : ''}`}
          onDragOver={(event) => {
            event.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(event) => {
            event.preventDefault();
            setDragging(false);
            addFiles(event.dataTransfer.files);
          }}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            multiple
            onChange={chooseFiles}
          />
          <button type="button" onClick={() => fileInputRef.current?.click()}>
            Add photos
          </button>
          <p>
            Select several photos at once, or add another batch. Use 1200 × 900 px for the clearest
            fit.
          </p>
        </div>

        {files.length ? (
          <div className="gallery-admin__queue">
            <p>
              {files.length} {files.length === 1 ? 'photo' : 'photos'} ready
              {selectedCategory ? ` for ${selectedCategory.name}` : ''}
            </p>
            <div className="gallery-admin__previews">
              {files.map((item) => (
                <figure key={item.key}>
                  <img src={item.url} alt="" />
                  <button type="button" onClick={() => removeQueued(item.key)} aria-label="Remove photo">
                    Remove
                  </button>
                </figure>
              ))}
            </div>
          </div>
        ) : null}

        <div className="gallery-admin__actions">
          <button type="submit" className="gallery-admin__primary" disabled={saving || !files.length}>
            {saving
              ? 'Publishing…'
              : files.length > 1
                ? `Publish ${files.length} photos`
                : files.length === 1
                  ? 'Publish 1 photo'
                  : 'Publish photos'}
          </button>
          {files.length ? (
            <button type="button" onClick={clearQueue}>
              Clear photos
            </button>
          ) : null}
        </div>
      </form>

      <section className="gallery-admin__list">
        <h2>Published photos</h2>
        {status === 'loading' ? <p className="gallery-admin__status">Loading gallery…</p> : null}
        {status === 'ready' && photos.length === 0 ? (
          <p className="gallery-admin__status">Published photos will appear here.</p>
        ) : null}
        {groups.map((group) => (
          <article key={group.id} className="gallery-admin__group">
            <header>
              <h3>
                {group.name}
                <span>
                  {group.photos.length} {group.photos.length === 1 ? 'photo' : 'photos'}
                </span>
              </h3>
              <button type="button" onClick={() => openPicker(group.id)}>
                Add photos
              </button>
            </header>
            <div className="gallery-admin__grid">
              {group.photos.map((photo) => (
                <article key={photo.id} className={photo.status === 'disabled' ? 'is-disabled' : ''}>
                  <img src={photo.src} alt={photo.alt} />
                  <div>
                    {photo.status === 'disabled' ? <span>Hidden</span> : null}
                    <div className="gallery-admin__row-actions">
                      <button
                        type="button"
                        onClick={() =>
                          setStatusFor(photo, photo.status === 'disabled' ? 'published' : 'disabled')
                        }
                      >
                        {photo.status === 'disabled' ? 'Show' : 'Hide'}
                      </button>
                      <button type="button" onClick={() => removePhoto(photo)}>
                        Delete
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </article>
        ))}
      </section>
    </div>
  );
}
