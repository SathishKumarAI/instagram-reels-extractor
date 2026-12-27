/** One headline number in a card: icon and label, the value, an optional line under
 *  it. Not for an A-versus-B row (Compare's Metric) or a pipeline step (Sync's
 *  Pipeline): those carry a winner or a state, which a tile does not. */
import type { LucideIcon } from "lucide-react";
import { Card, CardContent } from "./card";

export function StatTile({ icon: Icon, label, value, sub }: {
  icon?: LucideIcon;
  label: string;
  value: string;
  sub?: string;
}) {
  return (
    <Card>
      <CardContent className="pt-5">
        <div className="mb-1 flex items-center gap-2 text-muted">
          {Icon && <Icon size={16} aria-hidden />}<span className="text-xs">{label}</span>
        </div>
        <div className="text-2xl font-bold text-text">{value}</div>
        {sub && <div className="text-xs text-muted">{sub}</div>}
      </CardContent>
    </Card>
  );
}
