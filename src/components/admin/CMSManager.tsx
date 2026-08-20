import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { Headphones, BookOpen, HelpCircle, Sparkles, ExternalLink, Zap } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AudioCMSManager } from "./cms/AudioCMSManager";
import { HealingCMSManager } from "./cms/HealingCMSManager";
import { JournalCMSManager } from "./cms/JournalCMSManager";

export function CMSManager() {
  // Query quick stats count for header banner
  const audioCountQuery = useQuery({
    queryKey: ["admin-cms-audio-count"],
    queryFn: async () => {
      const { count, error } = await supabase
        .from("audio_first_aid")
        .select("id", { count: "exact", head: true });
      if (error) return 0;
      return count ?? 0;
    },
  });

  const healingCountQuery = useQuery({
    queryKey: ["admin-cms-healing-count"],
    queryFn: async () => {
      const { count, error } = await supabase
        .from("healing_modules")
        .select("id", { count: "exact", head: true });
      if (error) return 0;
      return count ?? 0;
    },
  });

  const promptsCountQuery = useQuery({
    queryKey: ["admin-cms-prompts-count"],
    queryFn: async () => {
      const { count, error } = await supabase
        .from("journal_prompts")
        .select("id", { count: "exact", head: true });
      if (error) return 0;
      return count ?? 0;
    },
  });

  return (
    <div className="space-y-5">
      {/* Top Banner Header & User Sync Links */}
      <div className="rounded-3xl border border-primary/20 bg-gradient-to-r from-primary/10 via-card to-emerald-500/10 p-5 shadow-sm">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="flex items-start gap-3">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-primary text-primary-foreground shadow-sm">
              <Headphones className="h-5 w-5" />
            </span>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="font-display text-lg font-bold text-foreground">
                  CMS Program & Content Pemulihan
                </h2>
                <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[10px] font-bold text-emerald-600 dark:text-emerald-400">
                  Realtime Synced
                </span>
              </div>
              <p className="mt-0.5 text-xs text-muted-foreground leading-relaxed">
                Kelola trek Audio Penenang (SOS 24/7), Modul Terstruktur 7-Day Healing Path, dan
                Pertanyaan Pemandu Jurnal R.A.S.A yang tampil langsung di dashboard pengguna.
              </p>
            </div>
          </div>

          {/* Quick Metrics & Links */}
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <Link
              to="/sos"
              target="_blank"
              className="inline-flex items-center gap-1.5 rounded-full border border-border/80 bg-background/80 px-3 py-1.5 text-xs font-semibold text-foreground transition hover:bg-muted hover:text-primary"
            >
              <Zap className="h-3.5 w-3.5 text-amber-500" />
              SOS Audio ({audioCountQuery.data ?? 0})
              <ExternalLink className="h-3 w-3 opacity-60" />
            </Link>
            <Link
              to="/healing"
              target="_blank"
              className="inline-flex items-center gap-1.5 rounded-full border border-border/80 bg-background/80 px-3 py-1.5 text-xs font-semibold text-foreground transition hover:bg-muted hover:text-primary"
            >
              <BookOpen className="h-3.5 w-3.5 text-primary" />
              Modul ({healingCountQuery.data ?? 0})
              <ExternalLink className="h-3 w-3 opacity-60" />
            </Link>
            <Link
              to="/jurnal"
              target="_blank"
              className="inline-flex items-center gap-1.5 rounded-full border border-border/80 bg-background/80 px-3 py-1.5 text-xs font-semibold text-foreground transition hover:bg-muted hover:text-primary"
            >
              <Sparkles className="h-3.5 w-3.5 text-indigo-500" />
              Jurnal ({promptsCountQuery.data ?? 0})
              <ExternalLink className="h-3 w-3 opacity-60" />
            </Link>
          </div>
        </div>
      </div>

      {/* Main CMS Sub-Tabs */}
      <Tabs defaultValue="audio" className="w-full">
        <TabsList className="grid w-full grid-cols-3 rounded-full bg-muted/70 p-1 shadow-inner">
          <TabsTrigger
            value="audio"
            className="rounded-full text-xs font-semibold data-[state=active]:bg-card data-[state=active]:shadow-sm"
          >
            <Headphones className="mr-2 h-3.5 w-3.5" /> SOS Audio Penenang
          </TabsTrigger>
          <TabsTrigger
            value="healing"
            className="rounded-full text-xs font-semibold data-[state=active]:bg-card data-[state=active]:shadow-sm"
          >
            <BookOpen className="mr-2 h-3.5 w-3.5" /> 7-Day Healing Path
          </TabsTrigger>
          <TabsTrigger
            value="prompts"
            className="rounded-full text-xs font-semibold data-[state=active]:bg-card data-[state=active]:shadow-sm"
          >
            <HelpCircle className="mr-2 h-3.5 w-3.5" /> Jurnal R.A.S.A Prompts
          </TabsTrigger>
        </TabsList>

        <TabsContent value="audio" className="mt-4">
          <AudioCMSManager />
        </TabsContent>

        <TabsContent value="healing" className="mt-4">
          <HealingCMSManager />
        </TabsContent>

        <TabsContent value="prompts" className="mt-4">
          <JournalCMSManager />
        </TabsContent>
      </Tabs>
    </div>
  );
}
