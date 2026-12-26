'use client';

import React, { useEffect, useState } from 'react';
import { Eye } from '@keyline-icons/react';
import { subscribeToViews } from '@/lib/viewsClient';

import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/animate-ui/components/animate/tooltip';

interface ViewCounterProps {
  showTooltip?: boolean;
}

export default function ViewCounter({ showTooltip = false }: ViewCounterProps) {
  const [views, setViews] = useState<number | null>(null);

  // Counting rules (real people only, once per browser session, once per new
  // session per IP) live in viewsClient and the views Worker.
  useEffect(() => subscribeToViews(setViews), []);

  const formattedViews = views !== null ? views.toLocaleString() : null;

  const eyeIcon = (
    <Eye
      size={15}
      strokeWidth={2.25}
      className="text-[#1D9BF0] shrink-0"
      aria-hidden="true"
    />
  );

  return (
    <div
      className="relative flex items-center gap-1.5 cursor-default group select-none rounded px-1 py-0.5 -mx-1 -my-0.5"
      role="status"
      aria-label={
        formattedViews
          ? `${formattedViews} views`
          : 'View counter'
      }
    >
      {showTooltip ? (
        <Tooltip side="top">
          <TooltipTrigger asChild>
            <span
              className="inline-flex items-center justify-center cursor-default focus:outline-none focus-visible:ring-1 focus-visible:ring-[#1D9BF0] rounded p-0.5 -m-0.5"
              tabIndex={0}
              role="img"
              aria-label="Views"
            >
              {eyeIcon}
            </span>
          </TooltipTrigger>
          <TooltipContent>
            <p>Views</p>
          </TooltipContent>
        </Tooltip>
      ) : (
        eyeIcon
      )}

      <span className="text-slate-700 dark:text-[#E7E9EA] font-medium tabular-nums min-w-[2ch]">
        {formattedViews !== null ? (
          formattedViews
        ) : (
          <span
            className="inline-block w-8 h-3.5 bg-slate-200 dark:bg-slate-800 rounded animate-pulse align-middle"
            aria-hidden="true"
          />
        )}
      </span>
    </div>
  );
}
