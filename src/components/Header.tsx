import { ReactNode } from "react";

interface HeaderProps {
  children?: ReactNode;
}
export const Header = ({ children }: HeaderProps) => {
  return (
    <div className="h-[50px] max-h-[50px] border-b border-dark-secondary flex items-center px-4 py-3 shrink-0">
      {children}
    </div>
  );
};
