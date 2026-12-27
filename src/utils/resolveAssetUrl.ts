import Config from '@/Config';

/**
 * API bisa mengembalikan URL penuh atau nama file relatif terhadap
 * storage uploads ({assetUrl}talenta/{path}). URL penuh diteruskan
 * apa adanya, path relatif digabung ke assetUrl.
 */
const resolveAssetUrl = (path?: string | null): string => {
  if (!path) return '';
  const p = String(path);
  if (/^(https?:|data:|blob:)/i.test(p)) return p;
  const clean = p.replace(/^\//, '');
  if (clean.startsWith('talenta/')) return `${Config.assetUrl}${clean}`;
  return `${Config.assetUrl}talenta/${clean}`;
};

export default resolveAssetUrl;
