import { CouchDbRowViewer } from "./CouchDbRowView";
import { useParseQueryParams } from "@/hooks/useParseQueryParams";
import { CouchDocView } from "./CouchDocView";

export const MainPane = () => {
  const { id: docId } = useParseQueryParams();

  return (
    <div className="h-full flex flex-col">
      <div className="flex-1 overflow-y-hidden">
        {docId ? <CouchDocView /> : <CouchDbRowViewer />}
      </div>
    </div>
  );
};
