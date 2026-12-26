/**
 * Safety stop for loops that read the whole catalogue page by page. They end on
 * the first incomplete page, so this only prevents an endless loop: keep it far
 * above the real size (1,027 products on 26/12/2026). At 50 per page, 200 pages
 * are 10,000 products.
 */
export const MAX_CATALOG_PAGES = 200;
