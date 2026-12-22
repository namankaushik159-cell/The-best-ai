import React from 'react';

interface ClaudeLogoProps {
  size?: number;
  className?: string;
}

export const ClaudeLogo: React.FC<ClaudeLogoProps> = ({ size = 24, className = '' }) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`shrink-0 ${className}`}
    >
      {/* Claude's signature terracotta asterisk / sunburst mark */}
      <path
        d="M12 2C12.5 7.5 16.5 11.5 22 12C16.5 12.5 12.5 16.5 12 22C11.5 16.5 7.5 12.5 2 12C7.5 11.5 11.5 7.5 12 2Z"
        fill="currentColor"
      />
      <circle cx="12" cy="12" r="1.8" fill="white" className="opacity-75" />
    </svg>
  );
};
