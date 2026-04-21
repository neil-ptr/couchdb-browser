import { useSearchParams } from "next/navigation";
import { useMemo } from "react";

export type CouchBrowserState = {
  db: string;
  view: string;
  viewPath: string;
  id: string;
};

export const useParseQueryParams = () => {
  const queryParams = useSearchParams().toString();

  const couchBrowserState = useMemo(() => {
    const couchBrowserState: CouchBrowserState = {
      db: "",
      view: "",
      viewPath: "",
      id: "",
    };
    if (queryParams.length === 0) return couchBrowserState;

    let truncatedQueryParams = decodeURIComponent(queryParams);
    if (truncatedQueryParams[truncatedQueryParams.length - 1] === "=")
      truncatedQueryParams = truncatedQueryParams.slice(0, -1);

    const viewPath = truncatedQueryParams.split("/");

    if (viewPath.length >= 1) {
      couchBrowserState.db = viewPath[0];
    }

    if (viewPath.length < 2) return couchBrowserState;

    if (viewPath[1] === "_design") {
      if (viewPath.length >= 4) {
        const designDoc = viewPath[2];
        const view = viewPath[4];
        couchBrowserState.viewPath = `_design/${designDoc}/_view/${view}`;
        couchBrowserState.view = view;
      }
    } else {
      couchBrowserState.id = viewPath[1];
    }

    return couchBrowserState;
  }, [queryParams]);

  return couchBrowserState;
};
