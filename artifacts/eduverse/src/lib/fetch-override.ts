/**
 * Overrides the global fetch to automatically inject the X-User-Id header
 * required by the backend API.
 */
const originalFetch = window.fetch;

window.fetch = async (input: RequestInfo | URL, init?: RequestInit) => {
  const userId = localStorage.getItem("eduverse_user_id");

  // Use the Headers constructor to correctly handle all header types
  // (plain objects, Headers instances, or arrays of tuples).
  // Spreading a Headers instance with {...headers} silently drops all entries.
  const headers = new Headers(init?.headers);
  if (userId) {
    headers.set("X-User-Id", userId);
  }

  return originalFetch(input, { ...init, headers });
};

export {};
