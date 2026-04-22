"use client";
import { useState } from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { DatabaseIcon, CodeIcon, CouchIcon } from "./Icons";

const navItems = [
  { href: "/browse", Icon: DatabaseIcon, label: "Browse Data" },
  { href: "/query", Icon: CodeIcon, label: "Query" },
];

const ChevronIcon = ({ collapsed }: { collapsed: boolean }) => (
  <svg
    className="h-4 w-4 shrink-0 transition-transform duration-200"
    style={{ transform: collapsed ? "rotate(0deg)" : "rotate(180deg)" }}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M9 18l6-6-6-6" />
  </svg>
);

export const NavBar = () => {
  const [collapsed, setCollapsed] = useState(true);
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const rawParams = decodeURIComponent(searchParams.toString());
  const db = rawParams.endsWith("=")
    ? rawParams.slice(0, -1).split("/")[0]
    : rawParams.split("/")[0];

  return (
    <nav
      className={`h-full flex flex-col shrink-0 border-r border-dark-secondary bg-dark-primary transition-all duration-200 overflow-hidden ${collapsed ? "w-12" : "w-40"}`}
    >
      <div
        className={`flex items-center gap-2.5 h-12 px-3 border-b border-dark-secondary shrink-0 text-primary-color ${collapsed ? "justify-center" : ""}`}
      >
        <div className="shrink-0">
          <CouchIcon />
        </div>
        {!collapsed && (
          <span className="text-sm font-semibold text-white truncate">
            CouchBrowser
          </span>
        )}
      </div>

      <div className="flex-1 flex flex-col pt-2">
        {navItems.map(({ href, Icon, label }) => {
          const active = pathname === href;
          const linkHref = db ? `${href}?${db}` : href;
          return (
            <div className="px-2 pb-1" key={label}>
              <Link
                key={href}
                href={linkHref}
                title={collapsed ? label : undefined}
                className={`flex items-center gap-2.5 h-9 px-3 transition-colors rounded-md w-full ${collapsed ? "justify-center" : ""} ${
                  active
                    ? "text-primary-color bg-primary/10"
                    : "text-secondary hover:text-primary hover:bg-dark-secondary"
                }`}
              >
                <div className="">
                  <Icon />
                </div>
                {collapsed ? null : (
                  <span className="text-sm truncate">{label}</span>
                )}
              </Link>
            </div>
          );
        })}
      </div>

      <button
        onClick={() => setCollapsed((v) => !v)}
        title={collapsed ? "Expand" : "Collapse"}
        className={`flex items-center gap-2.5 h-11 px-3 text-secondary hover:text-primary hover:bg-dark-secondary transition-colors border-t border-dark-secondary ${collapsed ? "justify-center" : ""}`}
      >
        <div className="shrink-0">
          <ChevronIcon collapsed={collapsed} />
        </div>
        {!collapsed && <span className="text-sm truncate">Collapse</span>}
      </button>
    </nav>
  );
};
