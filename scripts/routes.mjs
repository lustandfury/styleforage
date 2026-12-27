/**
 * Single source of truth for the site's public, indexable routes.
 * Used by both the sitemap generator and the prerender script so they can never drift.
 */
export function getPublicRoutes() {
  return [
    { path: '/', priority: 1.0, changefreq: 'weekly' },
    { path: '/contact', priority: 0.9, changefreq: 'monthly' },
    { path: '/evergreen', priority: 0.9, changefreq: 'monthly' },
    { path: '/one-event', priority: 0.9, changefreq: 'monthly' },
    { path: '/privacy', priority: 0.2, changefreq: 'monthly' },
    // The booking pages (/book/:id) are retired for now; enquiries start as a text to Roz from the home page.
  ];
}

/**
 * Prerendered but kept out of the sitemap: the home page with Women or Men already chosen (utils/imagePref.ts). They
 * carry the home page's canonical, so search engines count them as `/` rather than as copies of it.
 */
export function getPrerenderRoutes() {
  return [...getPublicRoutes(), { path: '/women' }, { path: '/men' }];
}
