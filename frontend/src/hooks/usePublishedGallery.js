import { useEffect, useState } from 'react';

const API_BASE = import.meta.env.DEV ? '' : import.meta.env.VITE_API_BASE_URL || '';

export function usePublishedGallery() {
  const [items, setItems] = useState(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let cancelled = false;

    fetch(`${API_BASE}/api/gallery/photos`)
      .then((response) => response.json())
      .then((data) => {
        if (!cancelled && data?.ok && Array.isArray(data.photos)) {
          setItems(data.photos);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setReady(true);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  return { items, ready };
}
