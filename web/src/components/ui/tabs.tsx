/** Tabs (Radix Tabs): arrow keys move between tabs, the panel is linked to its tab.
 *  Ported from the UI kit; 44 px high triggers with an accent underline. */
import * as React from "react";
import * as T from "@radix-ui/react-tabs";
import { cn } from "@/lib/utils";

export const Tabs = T.Root;
export const TabsContent = T.Content;

export const TabsList = (props: React.ComponentProps<typeof T.List>) => (
  <T.List {...props} className={cn("flex gap-5 overflow-x-auto border-b border-surface0 [scrollbar-width:none]", props.className)} />
);
export const TabsTrigger = (props: React.ComponentProps<typeof T.Trigger>) => (
  <T.Trigger {...props} className={cn("min-h-11 shrink-0 border-b-2 border-transparent px-0.5 text-sm font-semibold text-subtext hover:text-text focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent data-[state=active]:border-accent data-[state=active]:text-text disabled:cursor-not-allowed disabled:opacity-50", props.className)} />
);
