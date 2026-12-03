'use client';

import { useCallback, useEffect, useState } from 'react';
import { api } from '@/lib/api';

/**
 * Load data from a GET endpoint.
 *   const { data, error, loading, reload, setData } = useApi('/skills');
 * Pass null as the path to skip loading. Previous data stays visible while reloading.
 */
export function useApi(path) {
  const [version, setVersion] = useState(0);
  const [result, setResult] = useState({ key: null, data: null, error: null });
  const key = path ? `${path}#${version}` : null;

  useEffect(() => {
    if (!key) return undefined;
    const controller = new AbortController();
    api.get(path, { signal: controller.signal }).then(
      (res) => setResult({ key, data: res.data, error: null }),
      (error) => {
        if (error?.name !== 'AbortError') setResult((prev) => ({ key, data: prev.data, error }));
      },
    );
    return () => controller.abort();
  }, [key, path]);

  const reload = useCallback(() => setVersion((v) => v + 1), []);
  const setData = useCallback(
    (update) => setResult((prev) => ({ ...prev, data: typeof update === 'function' ? update(prev.data) : update })),
    [],
  );

  return {
    data: result.data,
    error: result.key === key ? result.error : null,
    loading: Boolean(key) && result.key !== key,
    reload,
    setData,
  };
}
