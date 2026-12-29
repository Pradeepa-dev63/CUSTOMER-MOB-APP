import { API_URL } from '../config';

// The backend returns picture paths like "/uploads/products/123.png".
// The phone needs the full address.
export function imageUrl(path) {
  if (!path) return null;
  if (path.startsWith('http')) return path;
  return `${API_URL}${path}`;
}

async function getJson(path) {
  let response;
  try {
    response = await fetch(`${API_URL}${path}`, { headers: { 'x-client': 'mobile' } });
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
    throw new Error(data?.message || 'Could not load the data');
  }
  return data;
}

// { banners, categories, products } for the Home screen
export const fetchHome = () => getJson('/api/catalog/home');



// every active category, for the Categories screen
export async function fetchCategories() {
  const data = await getJson('/api/catalog/categories');
  return data.categories || [];
}

// products of one category, for the category screen
export async function fetchProducts(categoryId) {
  const data = await getJson(`/api/catalog/products?category=${encodeURIComponent(categoryId)}`);
  return data.products || [];
}
