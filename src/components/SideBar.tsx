import React, { FormEvent, useRef } from "react";
import SelectDb from "./SelectDb";
import CouchViews from "./CouchViews";
import Button from "./Button";
import { useRouter } from "next/navigation";
import { useParseQueryParams } from "@/hooks/useParseQueryParams";
import { SearchDbIcon } from "./Icons";

export const SideBar = () => {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const { db } = useParseQueryParams();
  const router = useRouter();

  const handleSearch = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!inputRef.current?.value) return;
    router.push(`?${db}/${inputRef.current.value}`);
  };

  return (
    <div className="h-full flex flex-col">
      <div className="p-3 flex flex-col gap-2 shrink-0">
        <SelectDb key="sidebar-select" />
      </div>

      {db ? (
        <div className="grow overflow-y-hidden">
          <div className="px-3 pb-2">
            <form onSubmit={handleSearch} className="flex gap-2 items-center">
              <input
                className="w-full px-2 text-sm h-8"
                placeholder="Go to doc by ID"
                ref={inputRef}
              />
              <Button className="flex items-center h-8 px-2" type="primary">
                <SearchDbIcon />
              </Button>
            </form>
          </div>
          <CouchViews />
        </div>
      ) : (
        <div className="px-3 text-center">
          select a db to view design docs and views
        </div>
      )}
    </div>
  );
};
