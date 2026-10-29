import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { format, parseISO } from "date-fns";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { RELEASE_NOTES, type ReleaseNote } from "@/lib/release-notes";

const TYPE_LABELS: Record<ReleaseNote["type"], string> = {
  fix: "Fix",
  feature: "New",
  improvement: "Improvement",
};

export default function ReleaseNotesPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Link
          href="/settings"
          className="h-10 w-10 rounded-xl bg-accent flex items-center justify-center hover:bg-accent/80 transition-colors"
        >
          <ArrowLeft className="h-5 w-5 text-primary" />
        </Link>
        <div>
          <h1 className="text-2xl md:text-3xl font-bold">Release Notes</h1>
          <p className="text-sm text-muted-foreground">Recent changes and fixes to Chores</p>
        </div>
      </div>

      {RELEASE_NOTES.map((note) => (
        <Card key={`${note.date}-${note.title}`}>
          <CardHeader>
            <div className="flex items-center justify-between gap-2">
              <CardTitle>{note.title}</CardTitle>
              <Badge variant="secondary">{TYPE_LABELS[note.type]}</Badge>
            </div>
            <p className="text-xs text-muted-foreground">
              v{note.version} · {format(parseISO(note.date), "MMMM d, yyyy")}
            </p>
          </CardHeader>
          <CardContent>
            <ul className="list-disc pl-5 space-y-1 text-sm">
              {note.items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
