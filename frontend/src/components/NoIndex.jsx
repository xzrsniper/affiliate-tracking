import { useEffect } from 'react';
import { applyClientSeo } from '../utils/seo.js';

/**
 * Wraps utility / private / preview routes and forces
 * <meta name="robots" content="noindex, nofollow"> plus removes canonical.
 *
 * Parent effects run after child effects in React, so this wins over any
 * page-level applyClientSeo() call that would otherwise set "index, follow".
 */
export default function NoIndex({ children }) {
  useEffect(() => {
    applyClientSeo({ noindex: true });
  }, []);

  return children;
}
