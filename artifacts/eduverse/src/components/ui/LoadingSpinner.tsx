import { Loader2 } from "lucide-react";

export function LoadingSpinner() {
  return (
    <div className="flex flex-col items-center justify-center p-12 min-h-[400px]">
      <Loader2 className="w-12 h-12 text-primary animate-spin mb-4" />
      <p className="text-muted-foreground font-bold font-display animate-pulse">Loading awesomeness...</p>
    </div>
  );
}
