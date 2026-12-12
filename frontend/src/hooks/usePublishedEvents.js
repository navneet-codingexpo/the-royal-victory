import { useEffect, useState } from 'react';

const API_BASE = import.meta.env.DEV ? '' : import.meta.env.VITE_API_BASE_URL || '';

export function usePublishedEvents() {
  const [items, setItems] = useState([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let cancelled = false;

    fetch(`${API_BASE}/api/seminar/events`)
      .then((response) => response.json())
      .then((data) => {
        if (!cancelled && data?.ok && Array.isArray(data.events)) {
          setItems(data.events);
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
