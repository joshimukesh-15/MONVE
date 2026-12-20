const CHUNK_ERROR_PATTERNS = [
  /failed to fetch dynamically imported module/i,
  /importing a module script failed/i,
  /error loading dynamically imported module/i,
  /loading chunk \S+ failed/i,
  /chunkloaderror/i,
];

const NETWORK_ERROR_PATTERNS = [
  /failed to fetch/i,
  /networkerror/i,
  /network request failed/i,
  /load failed/i,
  /econnrefused/i,
  /err_connection_refused/i,
  /unable to reach/i,
];

const UNSAFE_INTERNAL_PATTERNS = [
  /https?:\/\//i,
  /\/src\//i,
  /\.(jsx|js|mjs|ts|tsx)\b/i,
  /^internal server error$/i,
  /^request failed with status \d+$/i,
  /\bat\s+\S+\s+\(/,
];

export function isChunkLoadError(error) {
  const name = String(error?.name || '');
  const message = String(error?.message || error || '');
  return (
    name === 'ChunkLoadError' ||
    CHUNK_ERROR_PATTERNS.some((pattern) => pattern.test(message))
  );
}

export function isNetworkError(error) {
  const name = String(error?.name || '');
  const message = String(error?.message || error || '');
  return (
    name === 'ApiNetworkError' ||
    NETWORK_ERROR_PATTERNS.some((pattern) => pattern.test(message))
  );
}

export function getHttpErrorMessage(status, serverMessage = '') {
  const cleaned = String(serverMessage || '').trim();
  const isSafeServerMessage =
    cleaned.length > 0 &&
    cleaned.length <= 160 &&
    !UNSAFE_INTERNAL_PATTERNS.some((pattern) => pattern.test(cleaned));

  if (isSafeServerMessage) {
    return cleaned;
  }

  switch (Number(status)) {
    case 400:
      return 'Check your details and try again.';
    case 401:
      return 'Your session expired. Sign in again to continue.';
    case 403:
      return 'You do not have permission to perform this action.';
    case 404:
      return 'The requested item could not be found.';
    case 408:
      return 'The request took too long. Check your connection and try again.';
    case 409:
      return 'This action conflicts with recent changes. Refresh and try again.';
    case 429:
      return 'Too many attempts. Wait a moment and try again.';
    case 500:
      return 'The server ran into a problem. Please try again shortly.';
    case 502:
    case 503:
    case 504:
      return 'The server is currently offline or unavailable. Check that it is running and try again.';
    default:
      return 'Something went wrong while completing your request. Please try again.';
  }
}

export function getFriendlyErrorInfo(error) {
  if (isChunkLoadError(error)) {
    return {
      kind: 'chunk',
      title: 'Page unavailable',
      message:
        'We could not load this page right now. Make sure the server is running and check your connection, then reload.',
    };
  }

  if (isNetworkError(error)) {
    return {
      kind: 'network',
      title: 'Server unreachable',
      message:
        'We could not connect to the server right now. Check your internet connection or confirm the server is running, then try again.',
    };
  }

  const raw = String(error?.message || '').trim();
  const safeCustom =
    raw.length > 0 &&
    raw.length <= 140 &&
    !UNSAFE_INTERNAL_PATTERNS.some((pattern) => pattern.test(raw));

  return {
    kind: 'runtime',
    title: 'Something went wrong',
    message: safeCustom
      ? raw
      : 'An unexpected issue interrupted this page. Reload the page or return home.',
  };
}
