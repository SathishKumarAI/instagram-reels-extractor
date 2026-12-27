/** A grey block in the shape of content that is still loading. Hidden from screen
 *  readers: the caller says "Loading" once with `EmptyState kind="loading"` or a status role. */
import { cn } from "@/lib/utils";

export const Skeleton = ({ className }: { className?: string }) => (
  <div aria-hidden="true" className={cn("animate-pulse rounded-lg bg-surface0 motion-reduce:animate-none", className)} />
);
