import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { type ReactNode, Suspense } from "react";
import { Loading, PageHeader } from "@/components/admin/page-header";
import { Card, CardContent } from "@/components/ui/card";
import { getDb } from "@/db/client";
import { formatBusinessDayNumeric } from "@/lib/date";
import { formatCents } from "@/lib/money";
import { cn } from "@/lib/utils";
import { listEvenings } from "@/server/reports";
import { requireVerwaltung } from "@/server/session";

export default function AbendePage() {
  return (
    <>
      <PageHeader
        title="Abende"
        description="Jeder Tag mit Buchungen ist ein Abend (Wechsel um 6 Uhr morgens). Antippen für den Abendabschluss."
      />
      <Suspense fallback={<Loading />}>
        <Abende />
      </Suspense>
    </>
  );
}

async function Abende() {
  await requireVerwaltung();
  const evenings = await listEvenings(getDb());
  if (evenings.length === 0) {
    return <p className="text-muted-foreground">Noch keine Abende – der erste entsteht mit der ersten Buchung an der Theke.</p>;
  }
  return (
    <Card>
      <CardContent className="overflow-x-auto">
        <table className="w-full min-w-[36rem] text-sm" data-testid="abende">
          <thead>
            <tr className="border-b text-left text-muted-foreground">
              <th className="py-2 pr-3 font-medium">Abend</th>
              <th className="py-2 pr-3 text-right font-medium">Umsatz</th>
              <th className="py-2 pr-3 text-right font-medium">Bezahlt</th>
              <th className="py-2 pr-3 text-right font-medium">Trinkgeld</th>
              <th className="py-2 pr-3 text-right font-medium">Rohgewinn</th>
              <th className="w-6" />
            </tr>
          </thead>
          <tbody className="divide-y">
            {evenings.map((e) => {
              const href = `/verwaltung/abende/${e.businessDate}`;
              return (
                <tr key={e.id} className="hover:bg-muted/50">
                  <LinkCell href={href} main>
                    <span className="font-medium">{formatBusinessDayNumeric(e.businessDate)}</span>
                    {e.title && <span className="text-muted-foreground"> · {e.title}</span>}
                  </LinkCell>
                  <LinkCell href={href} className="text-right font-semibold tabular-nums">
                    {formatCents(e.revenueCents)}
                  </LinkCell>
                  <LinkCell href={href} className="text-right tabular-nums">
                    {formatCents(e.paidCents)}
                  </LinkCell>
                  <LinkCell href={href} className="text-right tabular-nums">
                    {formatCents(e.tipCents)}
                  </LinkCell>
                  <LinkCell href={href} className={cn("text-right tabular-nums", e.profitCents < 0 && "text-destructive")}>
                    {formatCents(e.profitCents)}
                    {e.profitIncomplete && <span title="Für manche Artikel fehlt der Einkaufspreis">*</span>}
                  </LinkCell>
                  <LinkCell href={href} className="pr-0">
                    <ChevronRight className="size-4 text-muted-foreground" />
                  </LinkCell>
                </tr>
              );
            })}
          </tbody>
        </table>
        {evenings.some((e) => e.profitIncomplete) && (
          <p className="mt-3 text-sm text-muted-foreground">* Für manche verkauften Artikel ist noch kein Einkaufspreis bekannt – der Rohgewinn ist dort zu hoch.</p>
        )}
      </CardContent>
    </Card>
  );
}

/**
 * Zelle, die als Ganzes zum Abend führt. Jede Zelle hat ihren eigenen Link: Ein unsichtbarer Überzug über die
 * ganze Zeile bräuchte `position: relative` auf `<tr>`, das Safari nicht immer beachtet – dann führt jeder Tipp
 * zum untersten Abend. Nur der Link in der ersten Zelle ist für Tastatur und Vorlesefunktion da.
 */
function LinkCell({ href, main, className, children }: { href: string; main?: boolean; className?: string; children: ReactNode }) {
  return (
    <td className="p-0">
      <Link
        href={href}
        tabIndex={main ? undefined : -1}
        aria-hidden={main ? undefined : true}
        prefetch={main ? undefined : false}
        className={cn("block py-2.5 pr-3", className)}
      >
        {children}
      </Link>
    </td>
  );
}
