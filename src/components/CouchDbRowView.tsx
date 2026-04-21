import { useGetViewRows, ViewRow } from "@/hooks/useGetViewRows";
import { useRouter } from "next/navigation";
import React, { useMemo, useState } from "react";
import Button from "./Button";
import { useParseQueryParams } from "@/hooks/useParseQueryParams";
import SelectDb from "./SelectDb";
import { CodeIcon, DatabaseWarningIcon, KeyIcon } from "./Icons";

export const CouchDbRowViewer = () => {
  const [page, setPage] = useState("1");
  const [rowsPerPage] = useState(100);

  const pageNum = useMemo(() => {
    const pageNum = Number(page);
    if (isNaN(pageNum) || pageNum <= 1) {
      return 1;
    }

    return pageNum;
  }, [page]);

  const { data, isLoading, error } = useGetViewRows(pageNum, rowsPerPage);

  const handleNextPage = () => {
    setPage((prev) => String(Number(prev) + 1));
  };

  const handlePrevPage = () => {
    setPage((prev) => {
      const prevPageIndex = Number(prev);
      if (prevPageIndex > 1) return String(prevPageIndex - 1);
      return String(prevPageIndex);
    });
  };

  const disableNextButton = useMemo(() => {
    if (!data?.total_rows) return true;

    return Number(page) * rowsPerPage >= data.total_rows;
  }, [data?.total_rows, page, rowsPerPage]);

  const handlePageIndexChange = (num: string) => {
    setPage(String(num));
  };

  if (error)
    return (
      <div className="text-error text-center pt-4 flex justify-center flex-col items-center">
        <DatabaseWarningIcon />
        <div>{error.message}</div>
      </div>
    );

  return (
    <div className="flex flex-col h-full">
      <RowsTableView rows={data?.rows || []} isLoading={isLoading} />

      <div className="px-4 py-1.5 border-t border-dark-secondary flex flex-row gap-4 justify-between">
        <div className="flex items-center gap-3">
          <Button
            className="px-2 py-1"
            onClick={() => handlePrevPage()}
            disabled={Number(pageNum) <= 1}
          >
            Prev
          </Button>
          <div>Page </div>
          <input
            className="inline w-[40px] h-full px-2"
            value={page}
            onChange={(e) => handlePageIndexChange(e.target.value)}
          />
          <div className="line-clamp-1">
            {" "}
            of {Math.ceil((data?.total_rows || 0) / rowsPerPage)}
          </div>
          <Button
            className="px-2 py-1"
            onClick={() => handleNextPage()}
            disabled={disableNextButton}
          >
            Next
          </Button>
        </div>

        <div className="flex gap-2 items-center">
          <div className="line-clamp-1 text-ellipsis">
            {rowsPerPage} per page
          </div>

          <div>|</div>

          <div className="line-clamp-1 text-ellipsis">
            {data?.total_rows || 0} total rows
          </div>
        </div>
      </div>
    </div>
  );
};

type RowsTableProps = {
  rows: ViewRow[];
  isLoading: boolean;
};

const RowsTableView = ({ rows, isLoading }: RowsTableProps) => {
  const router = useRouter();

  const { db, view } = useParseQueryParams();

  const handleViewCouchDoc = (id: string) => {
    router.push(`?${db}/${id}`);
  };

  if (!db)
    return (
      <div className="h-full flex justify-center items-center">
        <div className="w-[300px]">
          <SelectDb centered={true} key="idk" />
        </div>
      </div>
    );

  if (isLoading)
    return (
      <div className="h-full p-2 flex flex-col gap-1">
        <div className="w-full animate-pulse bg-surface h-8 rounded-md"></div>
        <div className="w-full  animate-pulse bg-surface h-8 rounded-md"></div>
        <div className="w-full  animate-pulse bg-surface h-8 rounded-md"></div>
        <div className="w-3/4  animate-pulse bg-surface h-8 rounded-md"></div>
      </div>
    );

  if (view.length === 0) {
    return (
      <div className="h-full text-center pt-6 text-white font-semibold">
        Select a view
      </div>
    );
  }

  if (!rows || rows.length === 0)
    return (
      <div className="h-full text-center pt-6 text-white font-semibold">
        no rows returned from couch
      </div>
    );

  return (
    <div className="w-full h-full grid grid-rows-[repeat(1,_35px),_repeat(auto-fill,_50px)] auto-rows-[50px] overflow-y-scroll relative text-data text-white">
      <div className="flex w-full items-center sticky top-0 left-0 right-0 bg-surface border-b border-dark-secondary">
        <div className="gap-1 flex-1 flex items-center border-r h-full border-dark-secondary px-4">
          <div>
            <KeyIcon />
          </div>

          <div>Key</div>
        </div>

        <div className="flex-1  flex items-center px-4 gap-1">
          <div>
            <CodeIcon />
          </div>
          <div>Value</div>
        </div>
      </div>

      {rows.map((row, idx) => {
        return (
          <div
            className="flex w-full items-center border-b border-dark-secondary hover:bg-surface cursor-pointer transition ease-out duration-75"
            key={`${row.id}_${row.key}_${idx}`}
            onClick={() => handleViewCouchDoc(row.id)}
          >
            <div className="flex-1 border-r border-dark-secondary h-full flex flex-col items-start justify-center px-4 w-1/2">
              <div className="w-full font-mono text-code text-ellipsis line-clamp-1 text-[12px] overflow-hidden">
                {row.key ? JSON.stringify(row.key) : "null"}
              </div>

              <div className="w-full line-clamp-1 text-ellipsis overflow-hidden">
                <span className="text-primary">ID:</span> {row.id}
              </div>
            </div>

            <div className="flex-1 flex items-center text-secondary font-mono px-4 text-[12px] overflow-hidden w-1/2">
              <div className="text-ellipsis line-clamp-1">
                {JSON.stringify(row.value)}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};
