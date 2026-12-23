import { API_URL } from '../config';

// The backend returns picture paths like "/uploads/products/123.png".
// The phone needs the full address.
export function imageUrl(path) {
  if (!path) return null;
  if (path.startsWith('http')) return path;
  return `${API_URL}${path}`;
}

export async function fetchHome() {
  let response;
  try {
    response = await fetch(`${API_URL}/api/catalog/home`, { headers: { 'x-client': 'mobile' } });
  } catch (e) {
    throw new Error(`Cannot reach the server (${e.message})`);
  }

  let data = null;
  try {
    data = await response.json();
  } catch {
    // not JSON
  }

  if (!response.ok || !data?.success) {
    throw new Error(data?.message || 'Could not load products');
  }
  return data; // { banners, categories, products }
}
