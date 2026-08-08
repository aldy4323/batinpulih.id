import { useState, type ReactNode } from "react";
import { AdminHeader } from "./AdminHeader";
import { AdminSidebar, type AdminTab } from "./AdminSidebar";

interface AdminLayoutProps {
  activeTab: AdminTab;
  setActiveTab: (tab: AdminTab) => void;
  counts: {
    users: number;
    leads: number;
    posts: number;
    liveChats: number;
  };
  children: ReactNode;
}

export function AdminLayout({ activeTab, setActiveTab, counts, children }: AdminLayoutProps) {
  const getTabTitle = (tab: AdminTab) => {
    switch (tab) {
      case "overview":
        return "Dashboard Overview Analitik";
      case "users":
        return "Direktori & Keanggotaan Pengguna";
      case "cms":
        return "CMS Audio, Modul Pemulihan & Jurnal R.A.S.A";
      case "leads":
        return "Konsultasi Privat 1-on-1 & CMS Program";
      case "community":
        return "Moderasi Dinding Komunitas";
      default:
        return "Panel Admin";
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <AdminHeader title={getTabTitle(activeTab)} />
      <div className="flex flex-col md:flex-row md:min-h-[calc(100vh-4rem)]">
        <AdminSidebar activeTab={activeTab} setActiveTab={setActiveTab} counts={counts} />
        <main className="flex-1 p-4 sm:p-6 overflow-x-hidden">{children}</main>
      </div>
    </div>
  );
}
