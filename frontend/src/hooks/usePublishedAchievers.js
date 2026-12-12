import { useEffect, useState } from 'react';

const API_BASE = import.meta.env.DEV ? '' : import.meta.env.VITE_API_BASE_URL || '';

export function usePublishedAchievers() {
  const [people, setPeople] = useState(null);

  useEffect(() => {
    let cancelled = false;

    fetch(`${API_BASE}/api/achievers/people`)
      .then((response) => response.json())
      .then((data) => {
        if (!cancelled && data?.ok && Array.isArray(data.people)) {
          setPeople(data.people);
        }
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, []);

  return { people };
}
