export function getErrorMessage(error, fallback = 'Something went wrong. Please try again.') {
  const data = error?.response?.data;

  if (typeof data === 'string') return data;
  if (data?.message) {
    if (Array.isArray(data.message)) return data.message.join(', ');
    return data.message;
  }
  if (data?.error) {
    return typeof data.error === 'string' ? data.error : fallback;
  }
  if (error?.message && !error.message.includes('Network Error')) {
    return error.message;
  }
  if (error?.code === 'ERR_NETWORK' || error?.message === 'Network Error') {
    return 'Unable to reach the server. Check your connection and try again.';
  }
  return fallback;
}

export function getValidationMessages(error) {
  const details = error?.response?.data?.details || error?.response?.data?.errors;
  if (!details) return null;
  if (Array.isArray(details)) {
    return details.map((item) =>
      typeof item === 'string' ? item : item.message || 'Invalid field',
    );
  }
  if (typeof details === 'object') {
    return Object.entries(details).map(
      ([field, value]) => `${field}: ${Array.isArray(value) ? value.join(', ') : value}`,
    );
  }
  return null;
}
