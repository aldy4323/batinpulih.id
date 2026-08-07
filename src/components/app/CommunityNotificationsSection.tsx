import { useEffect } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Bell, Heart, MessageSquare, ShieldCheck, CheckCheck, Sparkles } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import {
  fetchUserCommunityNotifications,
  markNotifAsRead,
  markAllNotifsAsRead,
  CommunityNotificationItem,
} from "@/lib/communityNotifications";

export function CommunityNotificationsSection() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const qc = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ["community-user-notifications", user?.id],
    enabled: !!user?.id,
    queryFn: async () => {
      return await fetchUserCommunityNotifications(user!.id);
    },
  });

  // Realtime subscription for community comments and likes
  useEffect(() => {
    if (!user?.id) return;

    const channel = supabase
      .channel("dashboard-community-notifs-realtime")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "community_comments" },
        () => {
          qc.invalidateQueries({ queryKey: ["community-user-notifications", user.id] });
        }
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "community_likes" },
        () => {
          qc.invalidateQueries({ queryKey: ["community-user-notifications", user.id] });
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user?.id, qc]);

  const notifications = data?.notifications ?? [];
  const unreadNotifs = notifications.filter((n) => n.isUnread);
  const unreadCount = unreadNotifs.length;

  const handleMarkAllRead = () => {
    if (!user?.id) return;
    const unreadIds = unreadNotifs.map((n) => n.id);
    markAllNotifsAsRead(user.id, unreadIds);
    qc.invalidateQueries({ queryKey: ["community-user-notifications", user.id] });
  };

  const handleItemClick = (item: CommunityNotificationItem) => {
    if (user?.id) {
      markNotifAsRead(user.id, item.id);
      qc.invalidateQueries({ queryKey: ["community-user-notifications", user.id] });
    }
    void navigate({
      to: "/komunitas",
      search: { postId: item.postId },
    });
  };

  // Hide card completely if no unread notifications exist on dashboard
  if (isLoading || unreadCount === 0) {
    return null;
  }

  // Display top 5 unread notifications on dashboard
  const displayNotifs = unreadNotifs.slice(0, 5);

  return (
    <section className="rounded-3xl border border-primary/30 bg-card p-5 shadow-[0_4px_20px_-4px_rgba(20,184,166,0.12)] space-y-3.5 animate-fade-in">
      <div className="flex items-center justify-between gap-2 border-b border-border/50 pb-3">
        <div className="flex items-center gap-2">
          <div className="relative grid h-9 w-9 place-items-center rounded-2xl bg-primary text-primary-foreground">
            <Bell className="h-4.5 w-4.5 animate-bounce" />
            <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-rose-500 text-[10px] font-bold text-white shadow-xs">
              {unreadCount > 9 ? "9+" : unreadCount}
            </span>
          </div>
          <div>
            <h3 className="font-display text-sm font-bold text-foreground flex items-center gap-1.5">
              <span>Notifikasi Komunitas</span>
              <span className="rounded-full bg-primary/15 px-2 py-0.5 text-[10px] font-bold text-primary">
                {unreadCount} Baru
              </span>
            </h3>
            <p className="text-[11px] text-muted-foreground">
              Aktivitas pelukan & komentar terbaru pada ceritamu
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleMarkAllRead}
            className="inline-flex items-center gap-1 rounded-xl bg-muted px-2.5 py-1 text-[11px] font-semibold text-muted-foreground hover:bg-muted/80 hover:text-foreground transition cursor-pointer"
            title="Tandai semua sudah dibaca"
          >
            <CheckCheck className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Tandai Dibaca</span>
          </button>
        </div>
      </div>

      <div className="space-y-2">
        {displayNotifs.map((item) => {
          let IconComponent = MessageSquare;
          let iconBg = "bg-sky-500/10 text-sky-600";

          if (item.type === "like") {
            IconComponent = Heart;
            iconBg = "bg-rose-500/10 text-rose-500 fill-rose-500/20";
          } else if (item.type === "admin_reply") {
            IconComponent = ShieldCheck;
            iconBg = "bg-emerald-500/15 text-emerald-600";
          }

          const dateStr = new Date(item.createdAt).toLocaleDateString("id-ID", {
            day: "numeric",
            month: "short",
            hour: "2-digit",
            minute: "2-digit",
          });

          return (
            <div
              key={item.id}
              onClick={() => handleItemClick(item)}
              className="flex items-start gap-3 rounded-2xl p-3 text-xs transition cursor-pointer bg-primary/10 border border-primary/20 shadow-xs hover:bg-primary/15"
            >
              <div className={`grid h-8 w-8 shrink-0 place-items-center rounded-xl ${iconBg}`}>
                <IconComponent className="h-4 w-4" />
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-foreground truncate">
                    {item.type === "like" ? (
                      <span>🫂 {item.actorName} memberikan pelukan</span>
                    ) : item.type === "admin_reply" ? (
                      <span className="text-emerald-700 font-bold flex items-center gap-1">
                        <Sparkles className="h-3 w-3 inline text-emerald-600" /> {item.actorName}
                      </span>
                    ) : (
                      <span>💬 {item.actorName} mengomentari</span>
                    )}
                  </span>
                  <span className="text-[10px] text-muted-foreground shrink-0">{dateStr}</span>
                </div>

                {item.contentSnippet ? (
                  <p className="mt-0.5 text-foreground/80 font-medium line-clamp-2 leading-relaxed">
                    "{item.contentSnippet}"
                  </p>
                ) : (
                  <p className="mt-0.5 text-muted-foreground text-[11px]">
                    pada postingan: "{item.postSnippet}"
                  </p>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

