// Składa ścieżkę z JSON-a (np. "images/cover-book-1.svg") do adresu pliku z public/.
export function assetUrl(path) {
  if (!path) return '';
  const base = useRuntimeConfig().app.baseURL || '/';
  return base.replace(/\/?$/, '/') + path.replace(/^\/+/, '');
}
