import { useQuery } from "@tanstack/react-query";
import { useParseQueryParams } from "./useParseQueryParams";
import { useMemo } from "react";
import { couchFetch } from "@/lib/couchFetch";

const getDoc = async (db: string, id: string) => {
  const response = await couchFetch(
    `${process.env.NEXT_PUBLIC_COUCH_URL}/${db}/${id}?revs_info=true`,
  );
  if (!response.ok) {
    throw new Error("Failed to fetch document");
  }
  const data = await response.json();
  return data;
};

export const useGetCouchDoc = () => {
  const { db, id } = useParseQueryParams();

  const { data, isLoading, error } = useQuery({
    queryKey: [db, id],
    queryFn: () => getDoc(db, id),
  });

  const docData = useMemo(() => {
    const _revs_info = data?._revs_info;

    delete data?._revs_info;

    return {
      doc: data,
      revsInfo: _revs_info,
    };
  }, [data]);

  return {
    data: docData,
    error,
    isLoading,
  };
};
