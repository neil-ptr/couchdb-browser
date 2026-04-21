const couchBase = process.env.NEXT_PUBLIC_COUCH_URL!;
const authHeader = `Basic ${btoa(`${process.env.COUCH_USERNAME}:${process.env.COUCH_PASSWORD}`)}`;

async function proxy(req: Request, params: Promise<{ path: string[] }>) {
  const { path } = await params;
  const { search } = new URL(req.url);
  const url = `${couchBase}/${path.join("/")}${search}`;

  const init: RequestInit = {
    method: req.method,
    headers: { Authorization: authHeader, "Content-Type": "application/json" },
  };

  if (req.method !== "GET" && req.method !== "HEAD") {
    init.body = await req.text();
  }

  const res = await fetch(url, init);
  const data = await res.json();
  return Response.json(data, { status: res.status });
}

export const GET = (req: Request, { params }: { params: Promise<{ path: string[] }> }) =>
  proxy(req, params);

export const POST = (req: Request, { params }: { params: Promise<{ path: string[] }> }) =>
  proxy(req, params);
