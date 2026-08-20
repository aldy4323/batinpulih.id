import { useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Bell,
  Heart,
  MessageSquare,
  ShieldCheck,
  CheckCheck,
  Sparkles,
  X,
  ChevronRight,
} from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import {
  fetchUserCommunityNotifications,
  markNotifAsRead,
  markAllNotifsAsRead,
  CommunityNotificationItem,
} from "@/lib/communityNotifications";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

interface NotificationHistoryModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function NotificationHistoryModal({ open, onOpenChange }: NotificationHistoryModalProps) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [activeTab, setActiveTab] = useState<"all" | "unread">("all");

  const { data } = useQuery({
    queryKey: ["community-user-notifications", user?.id],
    enabled: !!user?.id && open,
    queryFn: async () => {
      return await fetchUserCommunityNotifications(user!.id);
    },
  });

  const notifications = data?.notifications ?? [];
  const unreadCount = data?.unreadCount ?? 0;

  const handleMarkAllRead = () => {
    if (!user?.id) return;
    const allIds = notifications.map((n) => n.id);
    markAllNotifsAsRead(user.id, allIds);
    qc.invalidateQueries({ queryKey: ["community-user-notifications", user.id] });
  };

  const handleItemClick = (item: CommunityNotificationItem) => {
    if (user?.id) {
      markNotifAsRead(user.id, item.id);
      qc.invalidateQueries({ queryKey: ["community-user-notifications", user.id] });
    }
    onOpenChange(false);
    void navigate({
      to: "/komunitas",
      search: { postId: item.postId },
    });
  };

  const filteredNotifs =
    activeTab === "unread" ? notifications.filter((n) => n.isUnread) : notifications;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md rounded-3xl p-0 overflow-hidden border border-border/80 bg-card shadow-2xl">
        <DialogHeader className="p-5 pb-3 border-b border-border/60 flex flex-row items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="grid h-9 w-9 place-items-center rounded-2xl bg-primary/10 text-primary">
              <Bell className="h-5 w-5" />
            </div>
            <div>
              <DialogTitle className="font-display text-base font-bold text-foreground">
                Riwayat Notifikasi
              </DialogTitle>
              <p className="text-xs text-muted-foreground">
                Aktivitas komunitas & pelukan dukungan
              </p>
            </div>
          </div>

          {unreadCount > 0 && (
            <button
              onClick={handleMarkAllRead}
              className="inline-flex items-center gap-1 rounded-xl bg-primary/10 px-2.5 py-1 text-[11px] font-semibold text-primary hover:bg-primary/20 transition cursor-pointer"
            >
              <CheckCheck className="h-3.5 w-3.5" />
              <span>Tandai Dibaca</span>
            </button>
          )}
        </DialogHeader>

        {/* Tab Filters */}
        <div className="flex border-b border-border/50 px-5 pt-2 bg-muted/20 text-xs font-semibold">
          <button
            onClick={() => setActiveTab("all")}
            className={`pb-2.5 px-3 border-b-2 transition cursor-pointer ${
              activeTab === "all"
                ? "border-primary text-primary font-bold"
                : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            Semua ({notifications.length})
          </button>
          <button
            onClick={() => setActiveTab("unread")}
            className={`pb-2.5 px-3 border-b-2 transition cursor-pointer ${
              activeTab === "unread"
                ? "border-primary text-primary font-bold"
                : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            Belum Dibaca {unreadCount > 0 ? `(${unreadCount})` : ""}
          </button>
        </div>

        {/* Notification Items List */}
        <div className="max-h-[60vh] overflow-y-auto p-4 space-y-2">
          {filteredNotifs.length === 0 ? (
            <div className="py-10 text-center text-xs text-muted-foreground">
              <Bell className="mx-auto h-8 w-8 opacity-40 mb-2" />
              <p>Belum ada riwayat notifikasi di kategori ini.</p>
            </div>
          ) : (
            filteredNotifs.map((item) => {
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
                  className={`flex items-start gap-3 rounded-2xl p-3 text-xs transition cursor-pointer border ${
                    item.isUnread
                      ? "bg-primary/10 border-primary/30 shadow-xs"
                      : "bg-muted/30 hover:bg-muted/60 border-transparent text-muted-foreground"
                  }`}
                >
                  <div className={`grid h-8 w-8 shrink-0 place-items-center rounded-xl ${iconBg}`}>
                    <IconComponent className="h-4 w-4" />
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-1">
                      <span
                        className={`font-semibold truncate ${item.isUnread ? "text-foreground font-bold" : "text-foreground/80"}`}
                      >
                        {item.type === "like" ? (
                          <span>🫂 {item.actorName} memberikan pelukan</span>
                        ) : item.type === "admin_reply" ? (
                          <span className="text-emerald-700 font-bold flex items-center gap-1">
                            <Sparkles className="h-3 w-3 inline text-emerald-600" />{" "}
                            {item.actorName}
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

                  <ChevronRight className="h-4 w-4 text-muted-foreground shrink-0 self-center" />
                </div>
              );
            })
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
