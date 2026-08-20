import {
  LayoutDashboard,
  Users,
  FileText,
  MessageCircleHeart,
  ShieldAlert,
  Leaf,
  CreditCard,
  Bot,
  BookOpen,
  Compass,
  Headphones,
} from "lucide-react";

export type AdminTab =
  | "overview"
  | "users"
  | "discovery"
  | "cms"
  | "leads"
  | "transactions"
  | "ai-monitoring"
  | "ai-knowledge"
  | "community";

interface AdminSidebarProps {
  activeTab: AdminTab;
  setActiveTab: (tab: AdminTab) => void;
  counts: {
    users: number;
    leads: number;
    posts: number;
    liveChats: number;
  };
}

export function AdminSidebar({ activeTab, setActiveTab, counts }: AdminSidebarProps) {
  const menuItems = [
    { id: "overview" as AdminTab, label: "Overview Analitik", icon: LayoutDashboard },
    { id: "users" as AdminTab, label: "Manajemen Pengguna", icon: Users, badge: counts.users },
    { id: "discovery" as AdminTab, label: "Discovery & Materi CMS", icon: Compass },
    {
      id: "leads" as AdminTab,
      label: "Konsultasi Privat & CMS",
      icon: MessageCircleHeart,
      badge: counts.leads,
    },
    { id: "transactions" as AdminTab, label: "Membership & Transaksi", icon: CreditCard },
    {
      id: "ai-monitoring" as AdminTab,
      label: "AI Chat Monitoring",
      icon: Bot,
      liveCount: counts.liveChats,
    },
    { id: "ai-knowledge" as AdminTab, label: "AI Knowledge Base", icon: BookOpen },
    { id: "cms" as AdminTab, label: "CMS Audio, Modul & Jurnal", icon: Headphones },
    {
      id: "community" as AdminTab,
      label: "Moderasi Komunitas",
      icon: ShieldAlert,
      badge: counts.posts,
    },
  ];

  return (
    <aside className="w-full shrink-0 border-b border-border/70 bg-card p-3 md:w-64 md:border-b-0 md:border-r">
      <div className="mb-4 hidden items-center gap-2.5 px-3 py-2 md:flex">
        <span className="grid h-9 w-9 place-items-center rounded-xl bg-primary text-primary-foreground">
          <Leaf className="h-5 w-5" />
        </span>
        <div>
          <p className="font-display font-bold text-foreground">batinpulih.id</p>
          <p className="text-[11px] text-muted-foreground">Admin Portal v2.0</p>
        </div>
      </div>

      <nav className="flex flex-row overflow-x-auto md:flex-col md:space-y-1">
        {menuItems.map(({ id, label, icon: Icon, badge, liveCount }) => {
          const active = activeTab === id;
          return (
            <button
              key={id}
              onClick={() => setActiveTab(id)}
              className={`flex shrink-0 items-center justify-between gap-2.5 rounded-2xl px-4 py-2.5 text-xs font-semibold transition ${
                active
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              }`}
            >
              <div className="flex items-center gap-2.5">
                <Icon className="h-4 w-4" />
                <span>{label}</span>
              </div>
              <div className="flex items-center gap-1">
                {/* Live pulse badge for AI monitoring */}
                {liveCount !== undefined && liveCount > 0 && (
                  <span className="flex items-center gap-1 rounded-full px-1.5 py-0.5 text-[10px] font-bold bg-emerald-500 text-white">
                    <span className="relative flex h-1.5 w-1.5">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75" />
                      <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-white" />
                    </span>
                    {liveCount}
                  </span>
                )}
                {/* Numeric badge for other menu items */}
                {badge !== undefined && (
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                      active
                        ? "bg-primary-foreground/20 text-primary-foreground"
                        : "bg-muted-foreground/15 text-muted-foreground"
                    }`}
                  >
                    {badge}
                  </span>
                )}
              </div>
            </button>
          );
        })}
      </nav>
    </aside>
  );
}
