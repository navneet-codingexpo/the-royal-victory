import { useEffect, useState } from 'react';

const API_BASE = import.meta.env.DEV ? '' : import.meta.env.VITE_API_BASE_URL || '';

export function useBlogFeed() {
  const [posts, setPosts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let cancelled = false;

    Promise.all([
      fetch(`${API_BASE}/api/blog/posts`).then((response) => response.json()),
      fetch(`${API_BASE}/api/blog/categories`).then((response) => response.json()),
    ])
      .then(([postData, categoryData]) => {
        if (cancelled) return;
        if (postData?.ok && Array.isArray(postData.posts)) setPosts(postData.posts);
        if (categoryData?.ok && Array.isArray(categoryData.categories)) {
          setCategories(categoryData.categories);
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

  return { posts, categories, ready };
}
