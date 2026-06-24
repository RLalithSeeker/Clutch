import React from 'react';

interface PanicRingProps {
  panic: number;
  colorClass: string;
  size?: number;
  strokeWidth?: number;
}

export function PanicRing({ panic, colorClass, size = 48, strokeWidth = 4 }: PanicRingProps) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const dashoffset = circumference - (panic / 100) * circumference;

  return (
    <div className="relative inline-flex items-center justify-center font-mono text-xs font-medium" style={{ width: size, height: size }}>
      <svg className="transform -rotate-90" width={size} height={size}>
        {/* Background circle */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="transparent"
          stroke="currentColor"
          strokeWidth={strokeWidth}
          className="text-slate-200/20"
        />
        {/* Progress circle */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="transparent"
          stroke="currentColor"
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={dashoffset}
          className={`${colorClass} transition-all duration-1000 ease-out`}
          strokeLinecap="round"
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">
        <span>{panic}</span>
      </div>
    </div>
  );
}
