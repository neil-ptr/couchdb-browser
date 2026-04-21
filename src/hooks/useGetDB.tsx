import { useQuery } from "@tanstack/react-query";
import { couchFetch } from "@/lib/couchFetch";

const getDatabases = async (): Promise<string[]> => {
  const response = await couchFetch(`${process.env.NEXT_PUBLIC_COUCH_URL}/_all_dbs`);
  if (!response.ok) {
    throw new Error("Failed to fetch databases");
  }
  const data = await response.json();
  return data;
};

export const useGetDbs = () => {
  const { data, isLoading } = useQuery({
    queryKey: ["databases"],
    queryFn: getDatabases,
  });

  return {
    databases: data,
    isLoading,
  };
};
