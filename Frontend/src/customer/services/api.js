import { API_URL } from '../config';

// Same path as your web app's authApi baseURL (".../api/auth")
const AUTH_BASE = `${API_URL}/api/auth`;

let authToken = null;
export const getToken = () => authToken;
export const setToken = token => {
  authToken = token;
};

async function request(path, body) {
  let res;
  try {
    res = await fetch(`${AUTH_BASE}${path}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-client': 'mobile',
        ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
      },
      credentials: 'include',
      body: JSON.stringify(body),
    });
   } catch (e) {
    console.log('Request failed:', `${AUTH_BASE}${path}`, e);
    throw new Error(`Cannot reach the server (${e.message}) at ${AUTH_BASE}${path}`);
  }

  let data = {};
  try {
    data = await res.json();
  } catch {
    // the response had no JSON body
  }

  if (!res.ok) {
    const error = new Error(data.message || 'Something went wrong. Please try again.');
    error.status = res.status;
    error.data = data;
    throw error;
  }

  // The server returns a token to mobile requests; keep it for later calls
  if (data.token) authToken = data.token;

  return { data, status: res.status };
}

const authApi = { post: request };
export default authApi;