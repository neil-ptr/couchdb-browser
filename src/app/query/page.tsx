"use client";
import { useState, useCallback, useMemo } from "react";
import SelectDb from "@/components/SelectDb";
import Button from "@/components/Button";
import { useParseQueryParams } from "@/hooks/useParseQueryParams";
import { couchFetch } from "@/lib/couchFetch";

const COUCH_URL = process.env.NEXT_PUBLIC_COUCH_URL!;

type Doc = Record<string, unknown>;
type QueryResult = { docs: Doc[]; bookmark?: string; warning?: string };

export default function Query() {
  const { db } = useParseQueryParams();

  const [queryText, setQueryText] = useState('{\n  "selector": {}\n}');
  const [limit, setLimit] = useState("25");
  const [result, setResult] = useState<QueryResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [bookmarkStack, setBookmarkStack] = useState<string[]>([]);
  const [currentBookmark, setCurrentBookmark] = useState<string | undefined>();

  const runQuery = useCallback(
    async (bookmark?: string) => {
      if (!db) return;
      setError(null);
      setIsLoading(true);
      try {
        let body: Record<string, unknown>;
        try {
          body = JSON.parse(queryText);
        } catch {
          setError("Invalid JSON");
          return;
        }
        body.limit = Number(limit) || 25;
        if (bookmark) body.bookmark = bookmark;

        const res = await couchFetch(`${COUCH_URL}/${db}/_find`, {
          method: "POST",
          body: JSON.stringify(body),
        });
        if (!res.ok) throw new Error(`Query failed (${res.status})`);
        setResult(await res.json());
      } catch (e) {
        setError((e as Error).message);
      } finally {
        setIsLoading(false);
      }
    },
    [db, queryText, limit],
  );

  const handleRun = () => {
    setBookmarkStack([]);
    setCurrentBookmark(undefined);
    runQuery();
  };

  const handleNext = () => {
    if (!result?.bookmark) return;
    setBookmarkStack((prev) => [...prev, currentBookmark ?? ""]);
    setCurrentBookmark(result.bookmark);
    runQuery(result.bookmark);
  };

  const handlePrev = () => {
    const stack = [...bookmarkStack];
    const last = stack.pop();
    setBookmarkStack(stack);
    const bm = last || undefined;
    setCurrentBookmark(bm);
    runQuery(bm);
  };

  const columns = useMemo(() => {
    if (!result?.docs.length) return [];
    const keys = new Set<string>();
    for (const doc of result.docs) {
      for (const key of Object.keys(doc)) {
        if (key !== "_id") keys.add(key);
      }
    }
    const arr = Array.from(keys);
    const revIdx = arr.indexOf("_rev");
    if (revIdx > 0) {
      arr.splice(revIdx, 1);
      arr.unshift("_rev");
    }
    return arr;
  }, [result?.docs]);

  const hasNext = result?.docs.length === Number(limit);
  const hasPrev = bookmarkStack.length > 0;

  return (
    <main className="w-full h-full flex flex-col">
      {/* Controls */}
      <div className="shrink-0 p-3 border-b border-dark-secondary flex flex-col gap-3">
        <div className="flex items-center gap-3 flex-wrap">
          <div className="w-72">
            <SelectDb />
          </div>
          <div className="flex items-center gap-2 ml-auto">
            <span className="text-secondary text-sm select-none">Limit</span>
            <input
              className="w-16 px-2 h-8 text-sm"
              type="number"
              min="1"
              max="1000"
              value={limit}
              onChange={(e) => setLimit(e.target.value)}
            />
            <Button
              type="primary"
              className="px-3 h-8 text-sm"
              onClick={handleRun}
              disabled={!db || isLoading}
            >
              {isLoading ? "Running…" : "Run"}
            </Button>
          </div>
        </div>
        <textarea
          className="w-full font-mono text-sm bg-dark-tertiary border border-dark-secondary rounded p-3 text-primary resize-none outline-none focus:border-primary/40 transition-colors"
          rows={6}
          value={queryText}
          onChange={(e) => setQueryText(e.target.value)}
          spellCheck={false}
        />
        {error && <div className="text-error text-sm">{error}</div>}
      </div>

      {/* Results */}
      <div className="flex-1 overflow-hidden flex flex-col min-h-0">
        {!result && !isLoading && (
          <div className="flex-1 flex items-center justify-center text-secondary text-sm">
            {db ? "Run a query to see results" : "Select a database first"}
          </div>
        )}

        {isLoading && (
          <div className="flex-1 p-3 flex flex-col gap-1.5">
            {Array.from({ length: 6 }).map((_, i) => (
              <div
                key={i}
                className="w-full animate-pulse bg-surface h-9 rounded"
              />
            ))}
          </div>
        )}

        {result && !isLoading && (
          <>
            {result.warning && (
              <div className="shrink-0 px-4 py-1.5 text-sm text-yellow-500/80 border-b border-yellow-500/10 bg-yellow-500/5">
                {result.warning}
              </div>
            )}
            {result.docs.length === 0 ? (
              <div className="flex-1 flex items-center justify-center text-secondary text-sm">
                No documents matched
              </div>
            ) : (
              <div className="flex-1 overflow-auto">
                <table
                  className="border-separate border-spacing-0"
                  style={{ minWidth: "100%" }}
                >
                  <thead>
                    <tr className="sticky top-0 z-10">
                      <th className="bg-surface border-b border-r border-dark-secondary px-3 py-2 text-left font-mono text-sm font-medium text-secondary whitespace-nowrap">
                        _id
                      </th>
                      {columns.map((col) => (
                        <th
                          key={col}
                          className="bg-surface border-b border-r border-dark-secondary px-3 py-2 text-left font-mono text-sm font-medium text-secondary whitespace-nowrap"
                          style={{ minWidth: 150 }}
                        >
                          {col}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {result.docs.map((doc, i) => (
                      <tr
                        key={i}
                        className="hover:bg-surface transition-colors duration-75"
                      >
                        <td className="border-b border-r border-dark-secondary px-3 py-2 font-mono text-sm text-code max-w-[260px]">
                          <div className="truncate">
                            {String(doc._id ?? "")}
                          </div>
                        </td>
                        {columns.map((col) => (
                          <td
                            key={col}
                            className="border-b border-r border-dark-secondary px-3 py-2 font-mono text-sm text-primary"
                            style={{ minWidth: 150 }}
                          >
                            <div className="line-clamp-1 max-w-[260px]">
                              {doc[col] !== undefined
                                ? JSON.stringify(doc[col])
                                : ""}
                            </div>
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            <div className="shrink-0 px-4 py-2 border-t border-dark-secondary flex items-center gap-2">
              <Button
                className="px-3 py-1 text-sm"
                onClick={handlePrev}
                disabled={!hasPrev || isLoading}
              >
                Prev
              </Button>
              <Button
                className="px-3 py-1 text-sm"
                onClick={handleNext}
                disabled={!hasNext || isLoading}
              >
                Next
              </Button>
              <span className="text-secondary text-sm ml-2">
                {result.docs.length} doc{result.docs.length !== 1 ? "s" : ""}
              </span>
            </div>
          </>
        )}
      </div>
    </main>
  );
}
