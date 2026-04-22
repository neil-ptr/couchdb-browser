import { useGetDbs } from "@/hooks/useGetDb";
import { useParseQueryParams } from "@/hooks/useParseQueryParams";
import Fuse from "fuse.js";
import { useRouter } from "next/navigation";
import { useCallback, useMemo, useRef, useState } from "react";
import debounce from "lodash.debounce";
import { DatabaseIcon } from "./Icons";

export default function SelectDb({ centered = false }: { centered?: boolean }) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [dropDownVisible, setDropDownVisible] = useState(false);
  const [filteredDatabases, setFilteredDatabases] = useState<string[]>([]);

  const router = useRouter();

  const { db } = useParseQueryParams();

  const { databases, isLoading } = useGetDbs();

  const fuse = useMemo(
    () => new Fuse<string>(databases || [], { threshold: 0.3 }),
    [databases],
  );

  const debouncedFilterDatabases = useMemo(
    () =>
      debounce((text) => {
        const results = fuse.search(text).map((result) => result.item);
        setFilteredDatabases(results);
      }, 300),
    [fuse],
  );

  const handleChangeSearchTerm = useCallback(() => {
    debouncedFilterDatabases(inputRef.current?.value || "");
  }, [debouncedFilterDatabases]);

  const onSelect = useCallback(
    (db: string) => {
      router.push(`?${db}`);
      setDropDownVisible(false);
    },
    [router],
  );

  const displayedDatabases = useMemo(() => {
    if (inputRef.current?.value && filteredDatabases.length)
      return filteredDatabases;

    if (databases?.length) return databases;

    return [];
  }, [databases, filteredDatabases]);

  return (
    <div className="relative select-none text-sm">
      <div
        className={`surface text-sm py-1 px-2 cursor-pointer flex items-center gap-1 ${centered ? "text-center" : ""}`}
        onClick={() => setDropDownVisible((prev) => !prev)}
      >
        <div>
          <DatabaseIcon />
        </div>

        {db ? (
          <div>
            Selected Database: <span className="text-white">{db}</span>
          </div>
        ) : (
          <div>Select a Database</div>
        )}
      </div>
      {dropDownVisible ? (
        <div className="pt-1 absolute w-full">
          <div className="surface">
            <div className="border-b border-dark-secondary">
              <input
                ref={inputRef}
                className="border-none bg-transparent w-full py-2 px-2"
                placeholder="Search for a database"
                onChange={handleChangeSearchTerm}
              />
            </div>
            <DBSuggestions
              databases={displayedDatabases}
              onSelect={onSelect}
              loading={isLoading}
            />
          </div>
        </div>
      ) : null}
    </div>
  );
}

const DBSuggestions = ({
  databases,
  onSelect,
  loading,
}: {
  databases: string[];
  onSelect: (db: string) => void;
  loading: boolean;
}) => {
  if (loading) return <div className="px-2 text-center py-4">loading</div>;

  if (!databases || databases?.length === 0)
    return <div className="px-2 text-center py-4">no results</div>;

  const truncatedDatabases = databases.slice(0, -1);

  return (
    <ul className="max-h-[400px] overflow-y-scroll">
      {truncatedDatabases.map((db) => (
        <li
          key={db}
          className="py-1 px-2 hover:bg-dark-secondary cursor-pointer"
          onClick={() => {
            onSelect(db);
          }}
        >
          {db}
        </li>
      ))}
    </ul>
  );
};
