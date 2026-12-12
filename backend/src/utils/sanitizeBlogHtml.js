const ALLOWED = new Set([
  'p',
  'br',
  'strong',
  'b',
  'em',
  'i',
  'u',
  's',
  'strike',
  'del',
  'a',
  'ul',
  'ol',
  'li',
  'div',
  'blockquote',
  'hr',
  'h1',
  'h2',
  'h3',
  'h4',
  'h5',
  'h6',
  'span',
  'pre',
]);

function safeStyle(attrs) {
  const source = String(attrs || '');
  const styleMatch = source.match(/style\s*=\s*(?:"([^"]*)"|'([^']*)')/i);
  const style = styleMatch?.[1] || styleMatch?.[2] || '';
  const parts = [];
  const align = style.match(/text-align\s*:\s*(left|center|right|justify)/i);
  const alignAttr = source.match(
    /\balign\s*=\s*(?:"(left|center|right|justify)"|'(left|center|right|justify)'|(left|center|right|justify))/i,
  );
  const alignValue = (align?.[1] || alignAttr?.[1] || alignAttr?.[2] || alignAttr?.[3] || '').toLowerCase();
  if (alignValue) parts.push(`text-align: ${alignValue}`);
  const color = style.match(
    /(?:^|;)\s*color\s*:\s*(#[0-9a-f]{3,8}|rgb\(\s*\d{1,3}\s*,\s*\d{1,3}\s*,\s*\d{1,3}\s*\))/i,
  );
  if (color) parts.push(`color: ${color[1]}`);
  return parts.length ? ` style="${parts.join('; ')}"` : '';
}

export function sanitizeBlogHtml(raw) {
  const input = String(raw || '')
    .replace(/\u0000/g, '')
    .replace(/<!--\s*more\s*-->/gi, '<div class="read-more" data-read-more="true">Read more</div>');
  const withoutBlocks = input
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<(script|style|iframe|object|embed|link|meta)[\s\S]*?<\/\1>/gi, '')
    .replace(/<(script|style|iframe|object|embed|link|meta)\b[^>]*\/?>/gi, '')
    .replace(/<font\b([^>]*)>/gi, (_match, attrs) => {
      const color = String(attrs).match(/color\s*=\s*(?:"([^"]+)"|'([^']+)'|([^\s>]+))/i);
      const value = color?.[1] || color?.[2] || color?.[3] || '';
      if (/^#[0-9a-f]{3,8}$/i.test(value) || /^rgb\(\s*\d{1,3}\s*,\s*\d{1,3}\s*,\s*\d{1,3}\s*\)$/i.test(value)) {
        return `<span style="color: ${value}">`;
      }
      return '<span>';
    })
    .replace(/<\/font>/gi, '</span>');

  return withoutBlocks
    .replace(/<\/?([a-z0-9:-]+)([^>]*)>/gi, (match, tag, attrs) => {
      const name = tag.toLowerCase();
      if (!ALLOWED.has(name)) return '';
      if (match.startsWith('</')) return name === 'br' ? '' : `</${name}>`;
      if (name === 'br') return '<br>';
      if (name === 'hr') return '<hr>';
      if (name === 'div' && /data-read-more\s*=\s*["']true["']/i.test(attrs)) {
        return '<div class="read-more" data-read-more="true">';
      }
      if (name === 'a') {
        const hrefMatch = String(attrs).match(/href\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i);
        const href = (hrefMatch?.[1] || hrefMatch?.[2] || hrefMatch?.[3] || '').trim();
        if (!/^https?:\/\//i.test(href) && !/^mailto:/i.test(href)) return '<a>';
        const safe = href.replace(/"/g, '%22');
        return `<a href="${safe}" target="_blank" rel="noopener noreferrer">`;
      }
      const style = safeStyle(attrs);
      if (!style && name === 'span') return '<span>';
      return `<${name}${style}>`;
    })
    .trim();
}

export function plainText(html) {
  return String(html || '')
    .replace(/<div[^>]*data-read-more[^>]*>[\s\S]*?<\/div>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/\s+/g, ' ')
    .trim();
}

export function excerptFrom(html) {
  const marker = String(html || '').search(/<div[^>]*data-read-more/i);
  const source = marker >= 0 ? html.slice(0, marker) : html;
  const text = plainText(source);
  if (!text) return plainText(html);
  return text.length > 180 ? `${text.slice(0, 177)}…` : text;
}
