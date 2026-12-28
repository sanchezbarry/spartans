import type { ReactNode } from 'react';
import '../../kit/prose.css';
import './article.css';

/**
 * The article stylesheets load here rather than in page.tsx. For an unknown slug the page calls
 * notFound() and ./not-found.tsx replaces it inside this layout, so the stylesheets the browser
 * was told to preload are still applied. With page-level imports the page was discarded and
 * Chrome warned that they were "preloaded but not used".
 */
export default function ArticleLayout({ children }: { children: ReactNode }) {
  return children;
}
