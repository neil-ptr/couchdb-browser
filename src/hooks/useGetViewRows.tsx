import { useQuery } from "@tanstack/react-query";
import { useParseQueryParams } from "./useParseQueryParams";
import { couchFetch } from "@/lib/couchFetch";

export type ViewRow = {
  id: string;
  key: string;
  value?: unknown;
};

type ViewRows = {
  offset: number;
  rows: ViewRow[];
  total_rows: number;
};

export type Document = {
  _id: string;
  _rev: string;
  [key: string]: unknown;
};

const getViewRows = async (
  db: string,
  viewPath: string,
  pageNum: number,
  rowsPerPage: number,
): Promise<ViewRows> => {
  const skip = (pageNum - 1) * rowsPerPage;
  const limit = rowsPerPage;
  const reduce = false;

  const response = await couchFetch(
    `${process.env.NEXT_PUBLIC_COUCH_URL}/${db}/${viewPath}?limit=${limit}&skip=${skip}&reduce=${reduce}`,
  );
  if (!response.ok) {
    const data = await response.json();

    let errorMessage = "Failed to fetch view rows";

    if (data?.reason) errorMessage = data.reason;

    throw new Error(errorMessage);
  }

  const data = await response.json();

  return data;
};

export const useGetViewRows = (pageNum: number, rowsPerPage: number) => {
  const { db, viewPath } = useParseQueryParams();

  const { data, isLoading, error } = useQuery({
    queryKey: [db, viewPath, pageNum, rowsPerPage],
    queryFn: () => getViewRows(db, viewPath, pageNum, rowsPerPage),
    enabled: Boolean(viewPath) && Boolean(db),
    // placeholderData: (prev) => prev,
  });

  return {
    data,
    isLoading,
    error,
  };
};
