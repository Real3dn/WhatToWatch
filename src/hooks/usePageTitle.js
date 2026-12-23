import { useEffect } from 'react';

export function usePageTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} · What To Watch` : 'What To Watch';
  }, [title]);
}
