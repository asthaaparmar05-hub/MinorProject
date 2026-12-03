// Single API client for the whole frontend.
// All calls go to /api/* on this origin; next.config.mjs proxies them to Express.
// Responses use the backend envelope: { success, message, data } or { success:false, message, errors }.

export class ApiError extends Error {
  constructor(status, message, errors = []) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.errors = errors;
  }
}

export const UNAUTHORIZED_EVENT = 'ncs:unauthorized';

async function request(method, path, { body, formData, signal } = {}) {
  const init = { method, credentials: 'include', headers: { Accept: 'application/json' }, signal };
  if (formData) {
    init.body = formData; // browser sets the multipart boundary
  } else if (body !== undefined) {
    init.headers['Content-Type'] = 'application/json';
    init.body = JSON.stringify(body);
  }

  let res;
  try {
    res = await fetch(`/api${path}`, init);
  } catch (err) {
    if (err?.name === 'AbortError') throw err;
    throw new ApiError(0, 'Cannot reach the server. Check your connection and try again.');
  }

  let json = null;
  try {
    json = await res.json();
  } catch {
    // Non-JSON response (e.g. proxy error page).
  }

  if (!res.ok || json?.success === false) {
    const message =
      json?.message ||
      (res.status >= 500 ? 'The server had a problem. Please try again in a moment.' : `Request failed (${res.status}).`);
    if (res.status === 401 && typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent(UNAUTHORIZED_EVENT));
    }
    throw new ApiError(res.status, message, json?.errors || []);
  }
  return json;
}

export const api = {
  get: (path, opts) => request('GET', path, opts),
  post: (path, body) => request('POST', path, { body }),
  put: (path, body) => request('PUT', path, { body }),
  patch: (path, body) => request('PATCH', path, { body }),
  del: (path, body) => request('DELETE', path, { body }),
  upload: (path, formData) => request('POST', path, { formData }),
};

/** Map backend validation errors to { fieldName: message }. */
export function fieldErrors(error) {
  const out = {};
  for (const e of error?.errors || []) if (e.field && !out[e.field]) out[e.field] = e.message;
  return out;
}
