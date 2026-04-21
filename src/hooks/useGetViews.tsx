import { useQuery } from "@tanstack/react-query";
import { useParseQueryParams } from "./useParseQueryParams";
import { couchFetch } from "@/lib/couchFetch";

export type CouchView = {
  designDoc: string;
  view: string;
  map: string;
};

type ViewMap = { map: string };

const getViews = async (db: string): Promise<CouchView[]> => {
  const response = await couchFetch(
    `${process.env.NEXT_PUBLIC_COUCH_URL}/${db}/_all_docs?startkey="_design/"&endkey="_design0"&include_docs=true`,
  );
  if (!response.ok) {
    const data = await response.json();

    let errorMessage = "Failed to fetch databases";

    if (data?.reason) errorMessage = data.reason;

    throw new Error(errorMessage);
  }

  const data = await response.json();

  const views: CouchView[] = [];
  for (const row of data.rows) {
    const designDoc = row.id;

    if (!row.doc.views) continue;

    for (const [view, viewMap] of Object.entries(row.doc.views)) {
      const map = (viewMap as ViewMap).map;
      views.push({ designDoc, view, map });
    }
  }

  return views;
};

export const useGetViews = () => {
  const { db } = useParseQueryParams();

  const { data, isLoading, error } = useQuery({
    queryKey: [db, "views"],
    queryFn: () => getViews(db!),
    enabled: Boolean(db),
  });

  return {
    views: data,
    error,
    isLoading,
  };
};
