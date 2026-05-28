import { ArrowDown } from "lucide-react";
import { cn } from "@/lib/utils";

interface FlowArrowProps {
  label?: string;
  className?: string;
}

export function FlowArrow({ label, className }: FlowArrowProps) {
  return (
    <div className={cn("flex flex-col items-center py-2 gap-1", className)}>
      <div className="w-px h-4 bg-gradient-to-b from-primary/60 to-primary" />
      {label && (
        <span className="text-[10px] text-primary font-medium px-2 py-0.5 rounded-full bg-primary/10 border border-primary/20">
          {label}
        </span>
      )}
      <ArrowDown className="w-4 h-4 text-primary" />
    </div>
  );
}
