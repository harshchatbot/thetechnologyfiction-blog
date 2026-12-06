"use client";

import { openFi } from "@/components/fi/fi-events";
import { cn } from "@/lib/utils/cn";

export function FiButton({ message, children, className }: { message?: string; children: React.ReactNode; className?: string }) {
  return (
    <button type="button" className={cn(className)} onClick={() => openFi(message)}>
      {children}
    </button>
  );
}
