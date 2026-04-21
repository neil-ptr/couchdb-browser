import React, { FC } from "react";

interface ButtonProps {
  onClick?: () => void;
  children: React.ReactNode;
  disabled?: boolean;
  className?: string;
  type?: "primary" | "secondary";
}

export const Button: FC<ButtonProps> = ({
  onClick,
  children,
  disabled = false,
  className = "",
  type = "secondary",
}) => {
  const buttonClass = `
    ${type === "primary" ? "colored-btn" : "surface hover:bg-surface/10"}
    ${disabled ? "cursor-not-allowed opacity-50" : ""}
  `;

  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`${buttonClass} ${className} transition duration-100`}
    >
      {children}
    </button>
  );
};

export default Button;
