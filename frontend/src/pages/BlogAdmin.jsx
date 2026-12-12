import { useEffect, useRef, useState } from 'react';
import { adminFetch } from '../utils/auth';
import './BlogAdmin.css';

const SPECIAL_CHARACTERS = [
  '—',
  '–',
  '…',
  '•',
  '“',
  '”',
  '‘',
  '’',
  '©',
  '®',
  '™',
  '€',
  '£',
  '¥',
  '§',
  '¶',
  '·',
  '«',
  '»',
  '¿',
  '¡',
];

function ToolButton({ label, onClick, pressed = false, children }) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      aria-pressed={pressed}
      className={pressed ? 'is-on' : ''}
      onMouseDown={(event) => event.preventDefault()}
      onClick={onClick}
    >
      {children}
    </button>
  );
}

const EMPTY_FORM = {
  title: '',
  categoryId: '',
  categoryName: '',
};

function plainText(html) {
  return String(html || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export default function BlogAdmin() {
  const editorRef = useRef(null);
  const savedRange = useRef(null);
  const [posts, setPosts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [categoryNames, setCategoryNames] = useState({});
  const [status, setStatus] = useState('loading');
  const [composerOpen, setComposerOpen] = useState(false);
  const [editingSlug, setEditingSlug] = useState('');
  const [form, setForm] = useState(EMPTY_FORM);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState('');
  const [linkOpen, setLinkOpen] = useState(false);
  const [linkDraft, setLinkDraft] = useState('');
  const [moreTools, setMoreTools] = useState(true);
  const [pastePlain, setPastePlain] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const [charsOpen, setCharsOpen] = useState(false);
  const [blockTag, setBlockTag] = useState('p');
  const [textColor, setTextColor] = useState('#0b1d3a');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  async function load() {
    const [postResponse, categoryResponse] = await Promise.all([
      adminFetch('/api/admin/blog/posts'),
      adminFetch('/api/admin/blog/categories'),
    ]);
    const postData = await postResponse.json();
    const categoryData = await categoryResponse.json();
    if (!postResponse.ok || !postData.ok || !categoryResponse.ok || !categoryData.ok) {
      throw new Error(postData.message || categoryData.message || 'Unable to load stories.');
    }
    setPosts(postData.posts);
    setCategories(categoryData.categories);
    setStatus('ready');
  }

  useEffect(() => {
    load().catch(() => setStatus('error'));
  }, []);

  function resetComposer() {
    setComposerOpen(false);
    setEditingSlug('');
    setForm(EMPTY_FORM);
    setImageFile(null);
    setImagePreview('');
    setLinkOpen(false);
    setLinkDraft('');
    setHelpOpen(false);
    setCharsOpen(false);
    if (editorRef.current) editorRef.current.innerHTML = '';
  }

  function openComposer(post) {
    setError('');
    setMessage('');
    setComposerOpen(true);
    setLinkOpen(false);
    setLinkDraft('');
    setImageFile(null);
    if (!post) {
      setEditingSlug('');
      const previous = posts[0];
      setForm({
        title: '',
        categoryId: previous?.category || categories[0]?.id || '',
        categoryName: '',
      });
      setImagePreview('');
      window.setTimeout(() => {
        if (editorRef.current) editorRef.current.innerHTML = '';
      }, 0);
      return;
    }
    setEditingSlug(post.slug);
    setForm({ title: post.title, categoryId: post.category, categoryName: '' });
    setImagePreview(post.image || '');
    window.setTimeout(() => {
      if (editorRef.current) editorRef.current.innerHTML = post.body || '';
    }, 0);
  }

  function rememberSelection() {
    const selection = window.getSelection();
    const editor = editorRef.current;
    if (!selection || selection.rangeCount === 0 || !editor) return;
    if (!editor.contains(selection.anchorNode)) return;
    savedRange.current = selection.getRangeAt(0).cloneRange();
  }

  function restoreSelection() {
    const selection = window.getSelection();
    if (!savedRange.current || !selection) return;
    selection.removeAllRanges();
    selection.addRange(savedRange.current);
  }

  function run(command, value = null) {
    editorRef.current?.focus();
    restoreSelection();
    document.execCommand(command, false, value);
    rememberSelection();
    syncBlock();
  }

  function syncBlock() {
    const node = savedRange.current?.startContainer;
    const element = node?.nodeType === 1 ? node : node?.parentElement;
    const block = element?.closest?.('h1,h2,h3,h4,h5,h6,pre,p');
    const tag = block?.tagName?.toLowerCase();
    setBlockTag(['h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'pre'].includes(tag) ? tag : 'p');
  }

  function openLink() {
    const node = savedRange.current?.startContainer;
    const element = node?.nodeType === 1 ? node : node?.parentElement;
    const anchor = element?.closest?.('a');
    setLinkDraft(anchor?.getAttribute('href') || '');
    setCharsOpen(false);
    setHelpOpen(false);
    setLinkOpen(true);
  }

  function insertReadMore() {
    const editor = editorRef.current;
    if (!editor) return;
    editor.querySelectorAll('[data-read-more]').forEach((node) => node.remove());
    editor.focus();
    restoreSelection();
    const marker = document.createElement('div');
    marker.className = 'read-more';
    marker.setAttribute('data-read-more', 'true');
    marker.setAttribute('contenteditable', 'false');
    marker.textContent = 'Read more';
    const selection = window.getSelection();
    if (!selection || selection.rangeCount === 0) {
      editor.appendChild(marker);
    } else {
      const range = selection.getRangeAt(0);
      range.collapse(false);
      range.insertNode(marker);
    }
    rememberSelection();
  }

  function insertCharacter(character) {
    run('insertText', character);
    setCharsOpen(false);
  }

  function onEditorPaste(event) {
    if (!pastePlain) return;
    event.preventDefault();
    const text = event.clipboardData?.getData('text/plain') || '';
    document.execCommand('insertText', false, text);
  }

  function applyLink() {
    const url = linkDraft.trim();
    if (!/^https?:\/\//i.test(url) && !/^mailto:/i.test(url)) {
      setError('Enter a full link, starting with https://');
      return;
    }
    setError('');
    const editor = editorRef.current;
    editor?.focus();
    const selection = window.getSelection();
    selection.removeAllRanges();
    if (savedRange.current) selection.addRange(savedRange.current);
    if (!savedRange.current || savedRange.current.collapsed) {
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.textContent = url;
      (savedRange.current || selection.getRangeAt(0)).insertNode(anchor);
    } else {
      document.execCommand('createLink', false, url);
    }
    setLinkOpen(false);
    setLinkDraft('');
  }

  async function addCategory() {
    setError('');
    setMessage('');
    const response = await adminFetch('/api/admin/blog/categories', {
      method: 'POST',
      body: JSON.stringify({ name: form.categoryName }),
    });
    const data = await response.json();
    if (!response.ok || !data.ok) {
      setError(data.message || 'The category could not be created.');
      return;
    }
    setCategories((current) => {
      if (current.some((item) => item.id === data.category.id)) return current;
      return [...current, data.category].sort((a, b) => a.name.localeCompare(b.name));
    });
    setForm((current) => ({ ...current, categoryId: data.category.id, categoryName: '' }));
    setMessage(`${data.category.name} is ready to use.`);
  }

  async function saveCategory(category) {
    const name = (categoryNames[category.id] ?? category.name).trim();
    setError('');
    setMessage('');
    const response = await adminFetch(`/api/admin/blog/categories/${category.id}`, {
      method: 'PATCH',
      body: JSON.stringify({ name }),
    });
    const data = await response.json();
    if (!response.ok || !data.ok) {
      setError(data.message || 'The category could not be renamed.');
      return;
    }
    setCategories((current) =>
      current
        .map((item) => (item.id === category.id ? data.category : item))
        .sort((a, b) => a.name.localeCompare(b.name)),
    );
    setCategoryNames((current) => {
      const next = { ...current };
      delete next[category.id];
      return next;
    });
    setMessage(`${data.category.name} is updated on the Blogs page.`);
  }

  async function removeCategory(category) {
    if (!window.confirm(`Remove “${category.name}” from the Blogs page?`)) return;
    setError('');
    setMessage('');
    const response = await adminFetch(`/api/admin/blog/categories/${category.id}`, {
      method: 'DELETE',
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok || !data.ok) {
      setError(data.message || 'The category could not be removed.');
      return;
    }
    setCategories((current) => current.filter((item) => item.id !== category.id));
    if (form.categoryId === category.id) {
      setForm((current) => ({ ...current, categoryId: '' }));
    }
    setMessage(`${category.name} is removed from the Blogs page.`);
  }

  async function publish(event) {
    event.preventDefault();
    setError('');
    setMessage('');
    const body = editorRef.current?.innerHTML || '';
    if (plainText(body).length < 20) {
      setError('Write the story. At least a short paragraph is needed.');
      return;
    }
    if (!editingSlug && !imageFile) {
      setError('Add a cover image.');
      return;
    }
    const payload = new FormData();
    payload.set('title', form.title);
    payload.set('categoryId', form.categoryId);
    payload.set('body', body);
    if (imageFile) payload.set('image', imageFile);

    setSaving(true);
    try {
      const response = await adminFetch(
        editingSlug ? `/api/admin/blog/posts/${editingSlug}` : '/api/admin/blog/posts',
        { method: editingSlug ? 'PATCH' : 'POST', body: payload },
      );
      const data = await response.json();
      if (!response.ok || !data.ok) {
        setError(data.message || 'The story could not be published.');
        return;
      }
      await load();
      resetComposer();
      setMessage('Published. It is now on the homepage and the Blogs page.');
    } catch {
      setError('The story could not be published.');
    } finally {
      setSaving(false);
    }
  }

  async function togglePost(post) {
    const next = post.status === 'disabled' ? 'published' : 'disabled';
    setError('');
    const response = await adminFetch(`/api/admin/blog/posts/${post.slug}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status: next }),
    });
    const data = await response.json();
    if (!response.ok || !data.ok) {
      setError(data.message || 'The story could not be updated.');
      return;
    }
    setPosts((current) => current.map((item) => (item.slug === post.slug ? { ...item, ...data.post } : item)));
    setMessage(
      next === 'disabled'
        ? 'Story hidden from the homepage and the Blogs page.'
        : 'Story is visible on the website again.',
    );
  }

  async function removePost(post) {
    if (!window.confirm(`Delete “${post.title}”?`)) return;
    setError('');
    const response = await adminFetch(`/api/admin/blog/posts/${post.slug}`, { method: 'DELETE' });
    const data = await response.json();
    if (!response.ok || !data.ok) {
      setError(data.message || 'The story could not be deleted.');
      return;
    }
    setPosts((current) => current.filter((item) => item.slug !== post.slug));
    if (editingSlug === post.slug) resetComposer();
    setMessage('Story deleted.');
  }

  if (status === 'loading') return <p className="blog-admin__status">Loading stories…</p>;
  if (status === 'error') {
    return <p className="blog-admin__status">Stories could not be loaded. Refresh the page and try again.</p>;
  }

  return (
    <div className="blog-admin">
      {message ? <p className="blog-admin__banner">{message}</p> : null}
      {error ? <p className="blog-admin__banner blog-admin__banner--error">{error}</p> : null}

      <section className="blog-admin__categories" aria-label="Blog categories">
        <div className="blog-admin__composer-head">
          <h2>Categories</h2>
          <p>These names are the filters on the Blogs page.</p>
        </div>

        <label className="blog-admin__new-category">
          Add category
          <span className="blog-admin__add">
            <input
              value={form.categoryName}
              maxLength={40}
              placeholder="e.g. Leadership"
              onChange={(event) =>
                setForm((current) => ({ ...current, categoryName: event.target.value }))
              }
              onKeyDown={(event) => {
                if (event.key === 'Enter') {
                  event.preventDefault();
                  addCategory();
                }
              }}
            />
            <button type="button" className="blog-admin__primary" onClick={addCategory}>
              Add
            </button>
          </span>
        </label>

        {categories.length === 0 ? (
          <p className="blog-admin__category-empty">No categories yet. Add one above.</p>
        ) : (
          <ul className="blog-admin__category-list">
            {categories.map((category) => {
              const draft = categoryNames[category.id] ?? category.name;
              const dirty = draft.trim() !== category.name;
              return (
                <li key={category.id} className="blog-admin__category-row">
                  <input
                    className="blog-admin__category-name"
                    value={draft}
                    maxLength={40}
                    aria-label={`Rename ${category.name}`}
                    onChange={(event) =>
                      setCategoryNames((current) => ({
                        ...current,
                        [category.id]: event.target.value,
                      }))
                    }
                    onKeyDown={(event) => {
                      if (event.key === 'Enter' && dirty) {
                        event.preventDefault();
                        saveCategory(category);
                      }
                    }}
                  />
                  <div className="blog-admin__category-actions">
                    <button
                      type="button"
                      className="blog-admin__category-save"
                      disabled={!dirty || saving}
                      onClick={() => saveCategory(category)}
                    >
                      Save
                    </button>
                    <button
                      type="button"
                      className="blog-admin__category-remove"
                      disabled={saving}
                      onClick={() => removeCategory(category)}
                    >
                      Remove
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <div className="blog-admin__toolbar">
        <button type="button" className="blog-admin__primary" onClick={() => openComposer(null)}>
          Publish a post
        </button>
      </div>

      {composerOpen ? (
        <form className="blog-admin__composer" onSubmit={publish}>
          <div className="blog-admin__composer-head">
            <h2>{editingSlug ? 'Edit story' : 'New story'}</h2>
            <p>Publishing adds it to the homepage and the Blogs page.</p>
          </div>

          <label>
            Title
            <input
              value={form.title}
              required
              maxLength={160}
              placeholder="Story title"
              onChange={(event) => setForm((current) => ({ ...current, title: event.target.value }))}
            />
          </label>

          <div className="blog-admin__category">
            <label>
              Category
              <select
                value={form.categoryId}
                required
                onChange={(event) => setForm((current) => ({ ...current, categoryId: event.target.value }))}
              >
                <option value="">Select a category</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Previous categories
              <select
                value={form.categoryId}
                onChange={(event) => setForm((current) => ({ ...current, categoryId: event.target.value }))}
              >
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="blog-admin__new-category">
              New category
              <span className="blog-admin__add">
                <input
                  value={form.categoryName}
                  maxLength={40}
                  placeholder="For example, Field notes"
                  list="published-category-names"
                  onChange={(event) =>
                    setForm((current) => ({ ...current, categoryName: event.target.value }))
                  }
                />
                <datalist id="published-category-names">
                  {categories.map((category) => (
                    <option key={category.id} value={category.name} />
                  ))}
                </datalist>
                <button type="button" onClick={addCategory}>
                  Add
                </button>
              </span>
            </label>
          </div>

          <label className="blog-admin__image">
            Cover image
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              onChange={(event) => {
                const file = event.target.files?.[0] || null;
                setImageFile(file);
                setImagePreview(file ? URL.createObjectURL(file) : imagePreview);
              }}
            />
          </label>
          {imagePreview ? <img className="blog-admin__preview" src={imagePreview} alt="" /> : null}

          <div className="blog-admin__editor">
            <div className="blog-admin__tools" role="toolbar" aria-label="Story formatting">
              <div className="blog-admin__tool-row">
                <ToolButton label="Bold" onClick={() => run('bold')}>
                  <b>B</b>
                </ToolButton>
                <ToolButton label="Italic" onClick={() => run('italic')}>
                  <i>I</i>
                </ToolButton>
                <ToolButton label="Strikethrough" onClick={() => run('strikeThrough')}>
                  <s>S</s>
                </ToolButton>
                <ToolButton label="Bulleted list" onClick={() => run('insertUnorderedList')}>
                  •
                </ToolButton>
                <ToolButton label="Numbered list" onClick={() => run('insertOrderedList')}>
                  1.
                </ToolButton>
                <ToolButton label="Blockquote" onClick={() => run('formatBlock', '<blockquote>')}>
                  ”
                </ToolButton>
                <ToolButton label="Horizontal line" onClick={() => run('insertHorizontalRule')}>
                  —
                </ToolButton>
                <ToolButton label="Align left" onClick={() => run('justifyLeft')}>
                  L
                </ToolButton>
                <ToolButton label="Align center" onClick={() => run('justifyCenter')}>
                  C
                </ToolButton>
                <ToolButton label="Align right" onClick={() => run('justifyRight')}>
                  R
                </ToolButton>
                <ToolButton label="Insert or edit link" pressed={linkOpen} onClick={openLink}>
                  Link
                </ToolButton>
                <ToolButton label="Remove link" onClick={() => run('unlink')}>
                  Unlink
                </ToolButton>
                <ToolButton label="Insert Read More tag" onClick={insertReadMore}>
                  More
                </ToolButton>
                <ToolButton
                  label="Toolbar toggle"
                  pressed={moreTools}
                  onClick={() => setMoreTools((open) => !open)}
                >
                  ▾
                </ToolButton>
              </div>
              {moreTools ? (
                <div className="blog-admin__tool-row">
                  <label className="blog-admin__style">
                    <span className="visually-hidden">Paragraph style</span>
                    <select
                      value={blockTag}
                      aria-label="Paragraph style"
                      onMouseDown={rememberSelection}
                      onChange={(event) => {
                        const value = event.target.value;
                        setBlockTag(value);
                        run('formatBlock', `<${value}>`);
                      }}
                    >
                      <option value="p">Paragraph</option>
                      <option value="h1">Heading 1</option>
                      <option value="h2">Heading 2</option>
                      <option value="h3">Heading 3</option>
                      <option value="h4">Heading 4</option>
                      <option value="h5">Heading 5</option>
                      <option value="h6">Heading 6</option>
                      <option value="pre">Preformatted</option>
                    </select>
                  </label>
                  <ToolButton label="Underline" onClick={() => run('underline')}>
                    <u>U</u>
                  </ToolButton>
                  <ToolButton label="Justify" onClick={() => run('justifyFull')}>
                    J
                  </ToolButton>
                  <label className="blog-admin__color" title="Text color">
                    <span className="visually-hidden">Text color</span>
                    <input
                      type="color"
                      value={textColor}
                      aria-label="Text color"
                      onMouseDown={rememberSelection}
                      onChange={(event) => {
                        setTextColor(event.target.value);
                        run('foreColor', event.target.value);
                      }}
                    />
                  </label>
                  <ToolButton
                    label="Paste as text"
                    pressed={pastePlain}
                    onClick={() => setPastePlain((on) => !on)}
                  >
                    Txt
                  </ToolButton>
                  <ToolButton label="Clear formatting" onClick={() => run('removeFormat')}>
                    Tx
                  </ToolButton>
                  <ToolButton
                    label="Special character"
                    pressed={charsOpen}
                    onClick={() => {
                      setHelpOpen(false);
                      setCharsOpen((open) => !open);
                    }}
                  >
                    Ω
                  </ToolButton>
                  <ToolButton label="Decrease indent" onClick={() => run('outdent')}>
                    ←
                  </ToolButton>
                  <ToolButton label="Increase indent" onClick={() => run('indent')}>
                    →
                  </ToolButton>
                  <ToolButton label="Undo" onClick={() => run('undo')}>
                    ↺
                  </ToolButton>
                  <ToolButton label="Redo" onClick={() => run('redo')}>
                    ↻
                  </ToolButton>
                  <ToolButton
                    label="Help"
                    pressed={helpOpen}
                    onClick={() => {
                      setCharsOpen(false);
                      setHelpOpen((open) => !open);
                    }}
                  >
                    ?
                  </ToolButton>
                </div>
              ) : null}
            </div>
            {linkOpen ? (
              <div className="blog-admin__link">
                <input
                  type="url"
                  value={linkDraft}
                  placeholder="https://"
                  onChange={(event) => setLinkDraft(event.target.value)}
                />
                <button type="button" onClick={applyLink}>
                  Apply link
                </button>
              </div>
            ) : null}
            {charsOpen ? (
              <div className="blog-admin__chars" role="listbox" aria-label="Special characters">
                {SPECIAL_CHARACTERS.map((character) => (
                  <button key={character} type="button" onClick={() => insertCharacter(character)}>
                    {character}
                  </button>
                ))}
              </div>
            ) : null}
            {helpOpen ? (
              <div className="blog-admin__help">
                <p>
                  Select text, then use the toolbar. The first row covers bold, italic, strike, lists,
                  quotes, a line, alignment, links, the Read More split, and this second row.
                </p>
                <p>
                  The second row sets the paragraph style, underline, justify, colour, plain paste,
                  clearing a style, special characters, indent, undo, and redo. Text before the Read
                  More tag is the preview on the homepage and the Blogs page.
                </p>
              </div>
            ) : null}
            <div
              ref={editorRef}
              className="blog-admin__sheet"
              contentEditable
              role="textbox"
              aria-multiline="true"
              aria-label="Story"
              data-placeholder="Write the story here. Use the toolbar to format it."
              onMouseUp={() => {
                rememberSelection();
                syncBlock();
              }}
              onKeyUp={() => {
                rememberSelection();
                syncBlock();
              }}
              onPaste={onEditorPaste}
            />
          </div>

          <div className="blog-admin__actions">
            <button type="submit" className="blog-admin__primary" disabled={saving}>
              {saving ? 'Publishing…' : 'Publish'}
            </button>
            <button type="button" onClick={resetComposer}>
              Cancel
            </button>
          </div>
        </form>
      ) : null}

      <section className="blog-admin__list" aria-label="Published stories">
        <h2>Published stories ({posts.length})</h2>
        {posts.length === 0 ? (
          <p className="blog-admin__status">No stories yet. Publish the first one above.</p>
        ) : (
          <ul>
            {posts.map((post) => (
              <li key={post.slug} className={post.status === 'disabled' ? 'is-disabled' : ''}>
                <img src={post.image} alt="" />
                <div>
                  <p>
                    {post.categoryLabel}
                    {post.status === 'disabled' ? (
                      <span className="blog-admin__disabled">Disabled</span>
                    ) : null}
                  </p>
                  <h3>{post.title}</h3>
                  <time>{post.date}</time>
                </div>
                <div className="blog-admin__row-actions">
                  <button type="button" onClick={() => openComposer(post)}>
                    Edit
                  </button>
                  <button type="button" onClick={() => togglePost(post)}>
                    {post.status === 'disabled' ? 'Enable' : 'Disable'}
                  </button>
                  <button type="button" onClick={() => removePost(post)}>
                    Delete
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
