"use client";
import { ReactNode, useCallback, useEffect, useState } from "react";

interface ResizablePaneProps {
  children?: ReactNode;
  initialSize: number;
  className?: string;
  grow?: boolean;
  minSize: number;
  maxSize?: number;
}

export const ResizablePane = ({
  initialSize,
  className,
  grow,
  minSize,
  maxSize,
  children,
}: ResizablePaneProps) => {
  const [size, setSize] = useState(initialSize);
  const [isResizing, setIsResizing] = useState(false);

  const handleMouseMove = useCallback(
    (e: MouseEvent) => {
      if (!isResizing) return;

      const movement = e.movementX;
      setSize((prev) => {
        let newSize = prev + movement;

        if (maxSize) newSize = Math.min(newSize, maxSize);

        newSize = Math.max(minSize, newSize);
        setSize(newSize);

        return prev + movement;
      });
    },
    [isResizing, maxSize, minSize],
  );

  const handleMouseDown = () => {
    setIsResizing(true);
    document.body.style.userSelect = "none";
  };

  const handleMouseUp = () => {
    setIsResizing(false);
    document.body.style.userSelect = "";
  };

  useEffect(() => {
    document.addEventListener("mousemove", handleMouseMove);
    document.addEventListener("mouseup", handleMouseUp);

    return () => {
      document.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseup", handleMouseUp);
    };
  }, [handleMouseMove]);

  return (
    <div
      style={{ width: `${size}px` }}
      className={`relative shrink-0 ${grow ? "grow" : ""} ${className || ""}`}
    >
      {!grow && (
        <>
          <div className="absolute w-px top-0 bottom-0 right-0 bg-dark-secondary z-10" />
          <div
            className={`absolute w-[8px] translate-x-[2px] top-0 bottom-0 right-0 cursor-col-resize hover:bg-dark-secondary z-10 ${
              isResizing ? "bg-dark-secondary" : ""
            }`}
            onMouseDown={handleMouseDown}
          />
        </>
      )}
      {children}
    </div>
  );
};
