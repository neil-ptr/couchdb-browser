const COUCH_BASE = process.env.NEXT_PUBLIC_COUCH_URL!;

export const couchFetch = (url: string, init?: RequestInit) =>
  fetch(url.replace(COUCH_BASE, "/api/couch"), init);
