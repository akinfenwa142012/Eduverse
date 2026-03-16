/**
 * Overrides the global fetch to automatically inject the X-User-Id header
 * required by the backend API.
 */
const originalFetch = window.fetch;

window.fetch = async (input: RequestInfo | URL, init?: RequestInit) => {
  const userId = localStorage.getItem("eduverse_user_id") || "1";
  
  const newInit = { ...init };
  newInit.headers = {
    ...newInit.headers,
    "X-User-Id": userId,
  };

  return originalFetch(input, newInit);
};

export {};
