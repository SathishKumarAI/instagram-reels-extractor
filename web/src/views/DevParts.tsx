/** /dev/parts: every shared part in its states (normal, disabled, error; hover, focus
 *  and pressed by pointer and keyboard), for the UI kit's checks. Dev only: App.tsx
 *  adds the route when import.meta.env.DEV, so `vite build` drops this file. Switch
 *  themes with the header's theme select. Invented text only. */
import { useState } from "react";
import { LayoutGrid, MoreHorizontal, Rows3, Star, Columns3 } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button, IconButton } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Choice } from "@/components/ui/choice";
import { Checkbox, RadioCard, Switch, ViewSwitch } from "@/components/ui/controls";
import { EmptyState } from "@/components/ui/empty-state";
import { ChartBar, Meter, UndoBar } from "@/components/ui/feedback";
import { Input } from "@/components/ui/input";
import { Kbd } from "@/components/ui/kbd";
import { Menu, RemovableChip } from "@/components/ui/menu";
import { ListRow, ReelCard } from "@/components/ui/reel-card";
import { Select } from "@/components/ui/select";
import { BottomSheet, SidePanel } from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Toaster } from "@/components/ui/toaster";

export const DEV_PARTS_MARKER = "reels-dev-parts"; // the prod-bundle test greps for this

const LOOKS = ["main", "plain", "quiet", "on", "danger"] as const;
const THUMB = "data:image/svg+xml;charset=utf-8," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 4 5"><rect width="4" height="5" fill="#3f7f68"/><circle cx="3" cy="1.5" r="1" fill="#9fd8bd"/></svg>');

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="space-y-3">
      <h2 className="text-lg font-semibold text-text">{title}</h2>
      {children}
    </section>
  );
}

export default function DevParts() {
  const [on, setOn] = useState(true);
  const [check, setCheck] = useState(false);
  const [radio, setRadio] = useState("light");
  const [view, setView] = useState<"grid" | "table" | "board">("grid");
  const [cat, setCat] = useState("");
  const [chips, setChips] = useState(["cooking", "Starred"]);
  const [panel, setPanel] = useState<"" | "side" | "sheet">("");
  const [starred, setStarred] = useState(false);
  return (
    <div className="space-y-10 p-6" data-dev={DEV_PARTS_MARKER}>
      <p className="max-w-3xl text-sm text-muted">Dev only. Every shared part, in its states. Hover, focus (Tab) and press each one; switch themes in the header.</p>

      <Section title="Buttons">
        <div className="flex flex-wrap gap-3">{LOOKS.map((l) => <Button key={l} variant={l}>{l}</Button>)}</div>
        <div className="flex flex-wrap gap-3">{LOOKS.map((l) => <Button key={l} variant={l} disabled>{l} disabled</Button>)}</div>
        <div className="flex flex-wrap items-center gap-3">
          <Button>default</Button><Button variant="ghost">ghost</Button><Button variant="outline">outline</Button>
          <IconButton label="Star" shortcut="S"><Star size={18} aria-hidden /></IconButton>
          <IconButton label="More actions (disabled)" disabled><MoreHorizontal size={18} aria-hidden /></IconButton>
          <Kbd>Ctrl K</Kbd>
        </div>
      </Section>

      <Section title="Fields">
        <div className="grid max-w-3xl gap-3 sm:grid-cols-2">
          <label className="text-sm text-text">Name<Input className="mt-1" placeholder="A sample name" /></label>
          <label className="text-sm text-text">Disabled<Input className="mt-1" disabled defaultValue="Cannot edit" /></label>
          <label className="text-sm text-text">With an error<Input className="mt-1 border-red" aria-invalid aria-describedby="dev-err" defaultValue="not a link" />
            <span id="dev-err" className="mt-1 block text-red">Paste a link that starts with https://</span></label>
          <label className="text-sm text-text">Select<Select className="mt-1 w-full" aria-label="Sample select"><option>First</option><option>Second</option></Select></label>
        </div>
      </Section>

      <Section title="Choices">
        <div className="flex flex-wrap items-center gap-4">
          <Switch label="Hide thumbnails" checked={on} onChange={setOn} />
          <Switch label="Disabled switch" checked={false} onChange={() => {}} disabled />
          <Checkbox label="Select this reel" checked={check} onChange={setCheck} />
          <Checkbox label="Disabled" checked onChange={() => {}} disabled />
          <Checkbox label="Accept the rule" checked={false} onChange={() => {}} error="Tick this to go on" />
        </div>
        <div className="grid max-w-3xl gap-3 sm:grid-cols-3">
          <RadioCard name="dev-theme" value="light" checked={radio === "light"} onChange={setRadio} title="Light" text="The kit's light palette" />
          <RadioCard name="dev-theme" value="dark" checked={radio === "dark"} onChange={setRadio} title="Dark" text="The kit's dark palette" />
          <RadioCard name="dev-theme" value="off" checked={false} onChange={setRadio} title="Disabled" text="Not offered" disabled />
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <ViewSwitch label="View" value={view} onChange={setView} views={[{ value: "grid", label: "Grid", icon: <LayoutGrid size={16} aria-hidden /> }, { value: "table", label: "Table", icon: <Rows3 size={16} aria-hidden /> }, { value: "board", label: "Board", icon: <Columns3 size={16} aria-hidden /> }]} />
          <Choice label="Category" value={cat} onChange={setCat} options={["cooking", "travel", "tech"].map((c, i) => ({ value: c, label: c, count: 10 - i }))} />
          <Choice label="Disabled filter" value="" onChange={() => {}} options={[]} disabled />
          {chips.map((c) => <RemovableChip key={c} onRemove={() => setChips(chips.filter((x) => x !== c))}>{c}</RemovableChip>)}
          <Badge>tag</Badge><Badge variant="genre">genre</Badge>
        </div>
      </Section>

      <Section title="Menus, panels, messages">
        <div className="flex flex-wrap items-center gap-3">
          <Menu trigger={<Button variant="plain">Actions</Button>} items={[{ label: "Mark unread", onSelect: () => toast("Marked unread") }, { label: "Disabled action", onSelect: () => {}, disabled: true }, { label: "Delete", onSelect: () => toast("Deleted (sample)"), danger: true }]} />
          <Button variant="plain" onClick={() => setPanel("side")}>Open side panel</Button>
          <Button variant="plain" onClick={() => setPanel("sheet")}>Open bottom sheet</Button>
          <Button variant="plain" onClick={() => toast("Saved", { action: { label: "Undo", onClick: () => {} } })}>Show a message</Button>
        </div>
        <UndoBar message="2 tags merged" onUndo={() => toast("Undone")} onDismiss={() => {}} />
        <Tabs defaultValue="one">
          <TabsList><TabsTrigger value="one">Summary</TabsTrigger><TabsTrigger value="two">Transcript</TabsTrigger><TabsTrigger value="three" disabled>Disabled</TabsTrigger></TabsList>
          <TabsContent value="one" className="pt-3 text-sm text-text">An invented summary.</TabsContent>
          <TabsContent value="two" className="pt-3 text-sm text-text">An invented transcript.</TabsContent>
        </Tabs>
      </Section>

      <Section title="Data">
        <div className="grid max-w-3xl gap-4">
          <Meter label="Monthly limit" value={4} max={10} unit=" $" />
          <Meter label="Near the limit" value={8.5} max={10} unit=" $" />
          <Meter label="Over the limit" value={10} max={10} unit=" $" />
          <ChartBar label="claude-haiku-5-5" value={27} max={27} text="$0.27" />
          <ChartBar label="reels-vision" value={13} max={27} text="$0.13" />
        </div>
      </Section>

      <Section title="Cards and rows">
        <div className="grid max-w-3xl gap-4 sm:grid-cols-3">
          <ReelCard reel={{ id: "S1", title: "A sample reel with a title long enough to need two lines or more", meta: "sample_author . Mar 2", thumb: THUMB, starred }} onOpen={() => toast("Open S1")} onStar={(_, v) => setStarred(v)} />
          <ReelCard reel={{ id: "S2", title: "", meta: "No title, no picture", thumb: null }} onOpen={() => toast("Open S2")} onStar={() => {}} />
          <Card><CardHeader><CardTitle>Card</CardTitle></CardHeader><CardContent className="text-sm text-subtext">Card text.</CardContent></Card>
        </div>
        <div className="max-w-md">
          <ListRow reel={{ id: "S1", title: "Selected row", meta: "sample_author", thumb: THUMB }} selected onOpen={() => {}} />
          <ListRow reel={{ id: "S2", title: "Another row", meta: "no picture", thumb: null }} onOpen={() => {}} />
        </div>
      </Section>

      <Section title="Loading, empty, error">
        <div className="grid max-w-3xl gap-3">
          <div className="space-y-2"><Skeleton className="h-4 w-2/3" /><Skeleton className="h-4 w-1/2" /></div>
          <EmptyState kind="loading">Loading…</EmptyState>
          <EmptyState>Nothing here yet.</EmptyState>
          <EmptyState kind="error">Could not load the sample.</EmptyState>
          <EmptyState title="No reels match" actions={<Button variant="plain">Clear filters</Button>}>Try fewer filters.</EmptyState>
          <EmptyState kind="error" title="Could not load" actions={<Button variant="main">Try again</Button>}>The server did not answer.</EmptyState>
        </div>
      </Section>

      {panel === "side" && <SidePanel id="dev-side" title="Side panel" onClose={() => setPanel("")}><p className="text-sm text-text">Invented panel text.</p></SidePanel>}
      {panel === "sheet" && <BottomSheet id="dev-sheet" title="Filters" onClose={() => setPanel("")}><Switch label="Starred only" checked={on} onChange={setOn} /></BottomSheet>}
      <Toaster />
    </div>
  );
}
