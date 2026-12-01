import React from 'react';

interface FormulaTextProps {
  formula: string;
  className?: string;
}

/**
 * Formats chemical formulas such as "C2H6" or "C6H12" with proper HTML subscripts.
 */
export const FormulaText: React.FC<FormulaTextProps> = ({ formula, className = '' }) => {
  if (!formula || formula === '-') {
    return <span className={className}>-</span>;
  }

  // Split around digit runs or algebraic subscripts like 2n+2, 2n-2, 2n, n
  const parts = formula.split(/(\d+|2n\+2|2n-2|2n|(?<=[A-Za-z])n(?=[A-Z]|$))/g);

  return (
    <span className={`font-mono tracking-tight ${className}`}>
      {parts.map((part, index) => {
        if (!part) return null;
        const isSub =
          /^\d+$/.test(part) ||
          part === '2n+2' ||
          part === '2n-2' ||
          part === '2n' ||
          part === 'n';
        return isSub ? (
          <sub key={index} className="text-[0.72em] font-semibold">
            {part}
          </sub>
        ) : (
          <React.Fragment key={index}>{part}</React.Fragment>
        );
      })}
    </span>
  );
};
