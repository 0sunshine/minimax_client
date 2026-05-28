import { cn } from "@/lib/utils";

interface PromptInputProps {
  label?: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  rows?: number;
  maxChars?: number;
  className?: string;
}

export function PromptInput({
  label,
  value,
  onChange,
  placeholder,
  rows = 3,
  maxChars = 500,
  className,
}: PromptInputProps) {
  return (
    <div className={cn("flex flex-col gap-1", className)}>
      {label && (
        <label className="text-sm font-medium text-foreground">{label}</label>
      )}
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        rows={rows}
        maxLength={maxChars}
        className="w-full resize-y rounded-lg bg-input border border-border px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-ring placeholder:text-muted-foreground"
      />
      <div className="flex justify-end text-xs text-muted-foreground">
        {value.length} / {maxChars}
      </div>
    </div>
  );
}
