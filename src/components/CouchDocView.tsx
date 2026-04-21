import { useGetCouchDoc } from "@/hooks/useGetCouchDoc";
import JsonView from "@uiw/react-json-view";

import { vscodeTheme } from "@uiw/react-json-view/vscode";
import Button from "./Button";
import { useParseQueryParams } from "@/hooks/useParseQueryParams";
import { useCallback, useState } from "react";
import { CopyIcon, DatabaseWarningIcon, ExpandIcon, LinkIcon } from "./Icons";

export const CouchDocView = () => {
  const { data, isLoading, error } = useGetCouchDoc();
  const [collapsed, setCollapsed] = useState(false);

  const { db, id } = useParseQueryParams();

  const handleOpenDocInCouch = useCallback(() => {
    window.open(
      `${process.env.NEXT_PUBLIC_COUCH_URL}/_utils/document.html?${db}/${id}`,
      "_blank",
    );
  }, [db, id]);

  const handleCopy = useCallback(() => {
    navigator.clipboard.writeText(JSON.stringify(data.doc));
  }, [data.doc]);

  const handleToggleExpand = useCallback(() => {
    setCollapsed((prev) => !prev);
  }, []);

  if (isLoading)
    return (
      <div className="p-2 flex flex-col gap-1">
        <div className="w-[25%] animate-pulse bg-surface h-4 rounded-md"></div>
        <div className="w-[28%] animate-pulse bg-surface h-4 rounded-md"></div>
        <div className="w-[34%]  animate-pulse bg-surface h-4 rounded-md"></div>
        <div className="w-[20%]  animate-pulse bg-surface h-4 rounded-md"></div>
        <div className="w-[5%]  animate-pulse bg-surface h-4 rounded-md"></div>
      </div>
    );

  if (error)
    return (
      <div className="text-error text-center pt-4 flex justify-center flex-col items-center">
        <DatabaseWarningIcon />
        <div>{error.message}</div>
      </div>
    );

  if (!data?.doc) return <div className="text-center pt-4">doc is null</div>;

  return (
    <div className="flex flex-col h-full">
      <div className="shrink-0 px-3 flex justify-between items-center py-1.5 border-b border-dark-secondary ">
        <div className="flex gap-2">
          <Button
            className="px-1.5 py-1 text-white flex items-center  gap-1"
            onClick={() => handleToggleExpand()}
          >
            <ExpandIcon />
            Expand
          </Button>

          <Button
            className="px-1.5 py-1 text-white flex items-center gap-1"
            onClick={() => handleCopy()}
          >
            <CopyIcon />
            Copy
          </Button>
        </div>

        <Button
          className="px-1.5 py-1 flex items-center gap-1"
          onClick={() => handleOpenDocInCouch()}
          type="primary"
        >
          <LinkIcon />
          Open in Couch
        </Button>
      </div>

      <JsonView
        value={data.doc}
        displayDataTypes={false}
        collapsed={collapsed}
        style={vscodeTheme}
        className="grow overflow-y-auto"
      />
      <div className="shrink-0 px-3 py-2 border-t border-dark-secondary h-[40px]">
        revs: {data?.revsInfo ? data.revsInfo.length : 0}
      </div>
    </div>
  );
};
