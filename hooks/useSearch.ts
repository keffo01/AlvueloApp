// hooks/useSearch.ts
import { useEffect, useState } from 'react';
import { API_ENDPOINTS_ACTIVE } from '@/constants/apiEndpoints';

export const useSearch = (searchText: string) => {
  const [results, setResults] = useState<{ establishments: any[]; products: any[] }>({
    establishments: [],
    products: [],
  });
  const [popularTags, setPopularTags] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  // Efecto 1: Cargar tags dinámicos al abrir la pantalla
  useEffect(() => {
    let active = true;

    fetch(API_ENDPOINTS_ACTIVE.search)
      .then((res) => res.json())
      .then((data) => {
        if (active) {
          setPopularTags(Array.isArray(data?.popularTags) ? data.popularTags : []);
        }
      })
      .catch((err) => console.error('Error cargando popularTags:', err));

    return () => {
      active = false;
    };
  }, []);

  // Efecto 2: Buscar con debounce de 500ms
  useEffect(() => {
    const query = searchText.trim();

    if (query.length < 3) {
      setResults({ establishments: [], products: [] });
      setLoading(false);
      return;
    }

    let active = true;
    setLoading(true);

    const timeoutId = setTimeout(() => {
      fetch(`${API_ENDPOINTS_ACTIVE.search}?q=${encodeURIComponent(query)}`)
        .then((res) => res.json())
        .then((data) => {
          if (!active) return;
          setResults({
            establishments: Array.isArray(data?.establishments) ? data.establishments : [],
            products: Array.isArray(data?.products) ? data.products : [],
          });
        })
        .catch((err) => {
          if (active) console.error('Error en búsqueda:', err);
        })
        .finally(() => {
          if (active) setLoading(false);
        });
    }, 500);

    return () => {
      active = false;
      clearTimeout(timeoutId);
    };
  }, [searchText]);

  return { ...results, popularTags, loading };
};