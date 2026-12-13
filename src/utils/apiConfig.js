/**
 * Get the API base URL based on environment
 * - In development: uses relative paths (Vite proxy handles it)
 * - In production: uses absolute URL from VITE_API_URL env variable
 */
export function getApiUrl(endpoint) {
  // Check if we have an explicit API URL (for production)
  const apiBaseUrl = import.meta.env.VITE_API_URL;

  // If we have an explicit base URL, use it (production)
  if (apiBaseUrl) {
    return `${apiBaseUrl}${endpoint}`;
  }

  // Otherwise, use relative path (development with Vite proxy)
  return endpoint;
}
