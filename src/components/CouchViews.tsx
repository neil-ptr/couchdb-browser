import { CouchView, useGetViews } from "@/hooks/useGetViews";
import Fuse from "fuse.js";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useParseQueryParams } from "@/hooks/useParseQueryParams";
import debounce from "lodash.debounce";
import Button from "./Button";
import { LinkIcon, ScrollIcon } from "./Icons";

export default function CouchViews() {
  const inputRef = useRef<null | HTMLInputElement>(null);
  const { views, isLoading } = useGetViews();
  const [filteredViews, setFilteredViews] = useState<CouchView[]>([]);

  const { db, viewPath } = useParseQueryParams();

  useEffect(() => {
    if (inputRef.current?.value) inputRef.current.value = "";
  }, [db]);

  const fuse = useMemo(
    () =>
      new Fuse(views || [], {
        threshold: 0.3,
        keys: ["designDoc", "view", "map"],
      }),
    [views],
  );

  const debouncedFilterViews = useMemo(
    () =>
      debounce((text) => {
        const results = fuse.search(text).map((result) => result.item);
        setFilteredViews(results);
      }, 100),
    [fuse],
  );

  const handleSetSearchTerm = useCallback(() => {
    debouncedFilterViews(inputRef.current?.value || "");
  }, [debouncedFilterViews]);

  const displayedViews = useMemo(() => {
    if (inputRef.current?.value && filteredViews) return filteredViews;

    if (views?.length) return views;

    return [];
  }, [filteredViews, views]);

  const scrollToView = useCallback(() => {
    const viewItem = document.getElementById(viewPath);
    if (viewItem) {
      viewItem.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }, [viewPath]);

  return (
    <div className="flex flex-col h-full select-none">
      <div className="pb-2 px-3 flex gap-1.5">
        <input
          ref={inputRef}
          className="px-2 py-1 w-full"
          placeholder="Search couch views"
          onChange={() => handleSetSearchTerm()}
        />
        <div className="shrink">
          <Button className="h-full px-2" onClick={() => scrollToView()}>
            <ScrollIcon />
          </Button>
        </div>
      </div>
      <div className="flex-1 overflow-y-auto">
        <ViewList views={displayedViews} loading={isLoading} />
      </div>
    </div>
  );
}

type ViewListProps = {
  views?: CouchView[];
  loading: boolean;
};

const ViewList = ({ views, loading }: ViewListProps) => {
  const router = useRouter();

  const { db, viewPath } = useParseQueryParams();

  const onSelectView = (viewPath: string) => {
    router.push(`?${db}/${viewPath}`);
  };

  const viewsSortedByDesignDoc = useMemo(() => {
    const viewsByDesignDoc = new Map<string, CouchView[]>();
    for (const view of views || []) {
      if (!viewsByDesignDoc.has(view.designDoc)) {
        viewsByDesignDoc.set(view.designDoc, []);
      }

      viewsByDesignDoc.get(view.designDoc)?.push(view);
    }

    const designDocs = [];
    for (const [designDoc, designDocViews] of viewsByDesignDoc.entries()) {
      const views = designDocViews.map((view) => view.view);

      designDocs.push({
        designDoc,
        views,
      });
    }
    return designDocs;
  }, [views]);

  const onOpenCouchViewLink = (designDoc: string, view: string) => {
    window.open(
      `${process.env.NEXT_PUBLIC_COUCH_URL}/_utils/database.html?${db}/${designDoc}/_view/${view}`,
      "_blank",
    );
  };

  if (loading) return <div className="px-2 text-center">loading</div>;

  if (!views || views.length === 0)
    return <div className="text-center">could not find any views</div>;

  if (views)
    return (
      <ul>
        {viewsSortedByDesignDoc.map((designDoc) => {
          let designDocName = designDoc.designDoc;
          const splitDesignDocName = designDoc.designDoc.split("/");
          if (splitDesignDocName.length >= 2) {
            designDocName = splitDesignDocName[1];
          }

          return (
            <div className="pb-4" key={designDocName}>
              <div className="text-secondary font-thin text-sm font-mono line-clamp-1 px-4 text-ellipsis overflow-hidden">
                {designDocName}
              </div>
              <div className="px-2">
                {designDoc.views.map((view) => {
                  const viewKey = `${designDoc.designDoc}/_view/${view}`;

                  return (
                    <div
                      key={viewKey}
                      id={viewKey}
                      onClick={() => onSelectView(viewKey)}
                      className={`mb-px flex items-center justify-between group px-2 py-0.5 cursor-pointer rounded hover:bg-dark-selection  ${viewKey === viewPath ? "rounded bg-dark-selection" : ""}`}
                    >
                      <span
                        className={`text-ellipsis overflow-hidden ${viewKey === viewPath ? "text-white rounded bg-dark-selection" : ""}`}
                      >
                        {view}
                      </span>
                      <span
                        className="text-right hidden group-hover:inline hover:text-white text-ellipsis overflow-hidden line-clamp-1 shrink-0"
                        onClick={(e) => {
                          e.stopPropagation();
                          onOpenCouchViewLink(designDoc.designDoc, view);
                        }}
                      >
                        <LinkIcon />
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </ul>
    );
};
