"use client";

import { openIra } from "@/components/ira/ira-events";
import { cn } from "@/lib/utils/cn";

export function IraButton({ message, children, className }: { message?: string; children: React.ReactNode; className?: string }) {
  return (
    <button type="button" className={cn(className)} onClick={() => openIra(message)}>
      {children}
    </button>
  );
}
