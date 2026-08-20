import {
  ShieldCheck,
  Ban,
  AlertTriangle,
  CheckCircle2,
  Crown,
  Check,
  X,
  RotateCcw,
} from "lucide-react";
import { getEffectiveTier } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { UserProfile } from "../UserDirectory";

type UserActionModalsProps = {
  selectedUser: UserProfile | null;
  onCloseDetailModal: () => void;
  onResetAICount: (user: UserProfile) => void;

  editingTierUser: UserProfile | null;
  onCloseTierModal: () => void;
  onSelectTier: (user: UserProfile, targetTier: "free" | "starter" | "basic" | "premium") => void;

  editingExpiryUser: UserProfile | null;
  expiryDateInput: string;
  onExpiryDateChange: (val: string) => void;
  onCloseExpiryModal: () => void;
  onSaveExpiryDate: () => void;

  confirmAdminUser: UserProfile | null;
  onCloseConfirmAdmin: () => void;
  onToggleAdmin: () => void;

  confirmBanUser: UserProfile | null;
  onCloseConfirmBan: () => void;
  onToggleBan: () => void;

  confirmDeleteUser: UserProfile | null;
  onCloseConfirmDelete: () => void;
  onDeleteUser: () => void;

  isProcessingAction: boolean;
};

export function UserActionModals({
  selectedUser,
  onCloseDetailModal,
  onResetAICount,
  editingTierUser,
  onCloseTierModal,
  onSelectTier,
  editingExpiryUser,
  expiryDateInput,
  onExpiryDateChange,
  onCloseExpiryModal,
  onSaveExpiryDate,
  confirmAdminUser,
  onCloseConfirmAdmin,
  onToggleAdmin,
  confirmBanUser,
  onCloseConfirmBan,
  onToggleBan,
  confirmDeleteUser,
  onCloseConfirmDelete,
  onDeleteUser,
  isProcessingAction,
}: UserActionModalsProps) {
  return (
    <>
      {/* User Activity Profile Detail Modal */}
      {selectedUser && (
        <UserProfileDetailModal
          user={selectedUser}
          onClose={onCloseDetailModal}
          onResetAI={() => onResetAICount(selectedUser)}
          onOpenTierModal={() => {
            const u = selectedUser;
            onCloseDetailModal();
            onSelectTier(u, getEffectiveTier(u) as any);
          }}
        />
      )}

      {/* Tier Selector Modal */}
      {editingTierUser && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/60 p-4 backdrop-blur-sm animate-in fade-in duration-150">
          <div className="w-full max-w-md rounded-3xl border border-border bg-card p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="grid h-10 w-10 place-items-center rounded-2xl bg-amber-500/15 text-amber-600 dark:text-amber-400">
                  <Crown className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-display font-bold text-base text-foreground">
                    Ubah Tier Keanggotaan
                  </h3>
                  <p className="text-xs text-muted-foreground">
                    {editingTierUser.email || editingTierUser.full_name}
                  </p>
                </div>
              </div>
              <button
                onClick={onCloseTierModal}
                className="grid h-8 w-8 place-items-center rounded-full bg-muted text-muted-foreground hover:bg-muted/80"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <p className="mt-4 text-xs text-muted-foreground">
              Pilih tingkat keanggotaan (Tier Plan) untuk pengguna ini:
            </p>

            <div className="mt-4 space-y-2.5">
              {[
                {
                  id: "free",
                  name: "Free (Gratis)",
                  desc: "Akses fitur gratis & 5 sesi AI konsultasi gratis",
                  badgeClass: "bg-muted text-muted-foreground font-semibold",
                },
                {
                  id: "starter",
                  name: "Starter Plan",
                  desc: "Akses materi pemula & kuota sesi tambahan",
                  badgeClass: "bg-blue-500 text-white font-bold",
                },
                {
                  id: "basic",
                  name: "Basic Plan",
                  desc: "Akses materi standar & fitur lengkap",
                  badgeClass: "bg-emerald-500 text-white font-bold",
                },
                {
                  id: "premium",
                  name: "Premium VIP",
                  desc: "Akses penuh seluruh fitur & prioritas mentoring",
                  badgeClass: "bg-amber-500 text-white font-bold shadow-xs",
                },
              ].map((t) => {
                const currentTier = getEffectiveTier(editingTierUser);
                const isSelected = currentTier === t.id;
                return (
                  <button
                    key={t.id}
                    onClick={() => {
                      onSelectTier(editingTierUser, t.id as any);
                      onCloseTierModal();
                    }}
                    className={`flex w-full items-center justify-between rounded-2xl border p-3.5 text-left transition ${
                      isSelected
                        ? "border-primary bg-primary/5 ring-2 ring-primary/20"
                        : "border-border/70 hover:border-border hover:bg-muted/40"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[10px] uppercase ${t.badgeClass}`}
                      >
                        {t.id}
                      </span>
                      <div>
                        <p className="font-semibold text-xs text-foreground">{t.name}</p>
                        <p className="text-[11px] text-muted-foreground">{t.desc}</p>
                      </div>
                    </div>
                    {isSelected && <Check className="h-4 w-4 text-primary shrink-0 ml-2" />}
                  </button>
                );
              })}
            </div>

            <div className="mt-6 flex justify-end">
              <Button variant="outline" onClick={onCloseTierModal} className="rounded-full text-xs">
                Tutup
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Expiry Date Picker Modal */}
      {editingExpiryUser && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/60 p-4 backdrop-blur-sm animate-in fade-in duration-150">
          <div className="w-full max-w-sm rounded-3xl border border-border bg-card p-6 shadow-2xl">
            <h3 className="font-display font-bold text-foreground">Atur Kadaluarsa Premium</h3>
            <p className="mt-1 text-xs text-muted-foreground">
              {editingExpiryUser.email || editingExpiryUser.full_name}
            </p>

            <div className="mt-4 space-y-2">
              <label className="text-xs font-semibold">Pilih Tanggal Kadaluarsa:</label>
              <Input
                type="date"
                value={expiryDateInput}
                onChange={(e) => onExpiryDateChange(e.target.value)}
                className="rounded-xl"
              />
            </div>

            <div className="mt-6 flex justify-end gap-2">
              <Button variant="outline" onClick={onCloseExpiryModal} className="rounded-full">
                Batal
              </Button>
              <Button onClick={onSaveExpiryDate} className="rounded-full">
                Simpan Tanggal
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Confirm Toggle Admin Modal */}
      {confirmAdminUser && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/60 p-4 backdrop-blur-sm animate-in fade-in duration-150">
          <div className="w-full max-w-md rounded-3xl border border-border bg-card p-6 shadow-2xl">
            <div className="flex items-center gap-3">
              <div className="grid h-10 w-10 place-items-center rounded-2xl bg-purple-500/15 text-purple-600">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-display font-bold text-foreground">
                  {confirmAdminUser.isAdmin ? "Cabut Role Admin" : "Jadikan Admin"}
                </h3>
                <p className="text-xs text-muted-foreground">
                  {confirmAdminUser.email || confirmAdminUser.full_name}
                </p>
              </div>
            </div>

            <p className="mt-4 text-xs text-muted-foreground leading-relaxed">
              {confirmAdminUser.isAdmin
                ? `Apakah Anda yakin ingin mencabut hak akses Admin dari ${confirmAdminUser.full_name || confirmAdminUser.email}? Pengguna tidak akan bisa lagi mengakses Back-Office Dashboard.`
                : `Apakah Anda yakin ingin menjadikan ${confirmAdminUser.full_name || confirmAdminUser.email} sebagai Admin? Pengguna ini akan memiliki akses penuh ke seluruh fitur Back-Office Admin Portal.`}
            </p>

            <div className="mt-6 flex justify-end gap-2">
              <Button
                variant="outline"
                onClick={onCloseConfirmAdmin}
                className="rounded-full"
                disabled={isProcessingAction}
              >
                Batal
              </Button>
              <Button
                onClick={onToggleAdmin}
                className="rounded-full bg-purple-600 text-white hover:bg-purple-700"
                disabled={isProcessingAction}
              >
                {isProcessingAction
                  ? "Memproses…"
                  : confirmAdminUser.isAdmin
                    ? "Ya, Cabut Admin"
                    : "Ya, Jadikan Admin"}
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Confirm Ban / Unban Modal */}
      {confirmBanUser && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/60 p-4 backdrop-blur-sm animate-in fade-in duration-150">
          <div className="w-full max-w-md rounded-3xl border border-border bg-card p-6 shadow-2xl">
            <div className="flex items-center gap-3">
              <div
                className={`grid h-10 w-10 place-items-center rounded-2xl ${confirmBanUser.is_banned ? "bg-emerald-500/15 text-emerald-600" : "bg-red-500/15 text-red-600"}`}
              >
                {confirmBanUser.is_banned ? (
                  <CheckCircle2 className="h-5 w-5" />
                ) : (
                  <Ban className="h-5 w-5" />
                )}
              </div>
              <div>
                <h3 className="font-display font-bold text-foreground">
                  {confirmBanUser.is_banned ? "Buka Pemblokiran Akun" : "Blokir (Banned) Akun"}
                </h3>
                <p className="text-xs text-muted-foreground">
                  {confirmBanUser.email || confirmBanUser.full_name}
                </p>
              </div>
            </div>

            <p className="mt-4 text-xs text-muted-foreground leading-relaxed">
              {confirmBanUser.is_banned
                ? `Apakah Anda yakin ingin membuka blokir akun ${confirmBanUser.full_name || confirmBanUser.email}? Pengguna akan dapat masuk dan menggunakan aplikasi kembali.`
                : `Apakah Anda yakin ingin memblokir akun ${confirmBanUser.full_name || confirmBanUser.email}? Pengguna tidak akan dapat mengakses fitur aplikasi saat diblokir.`}
            </p>

            <div className="mt-6 flex justify-end gap-2">
              <Button
                variant="outline"
                onClick={onCloseConfirmBan}
                className="rounded-full"
                disabled={isProcessingAction}
              >
                Batal
              </Button>
              <Button
                onClick={onToggleBan}
                variant={confirmBanUser.is_banned ? "default" : "destructive"}
                className="rounded-full"
                disabled={isProcessingAction}
              >
                {isProcessingAction
                  ? "Memproses…"
                  : confirmBanUser.is_banned
                    ? "Ya, Buka Blokir"
                    : "Ya, Blokir Pengguna"}
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Confirm Delete Account Modal */}
      {confirmDeleteUser && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/60 p-4 backdrop-blur-sm animate-in fade-in duration-150">
          <div className="w-full max-w-md rounded-3xl border border-destructive/40 bg-card p-6 shadow-2xl">
            <div className="flex items-center gap-3">
              <div className="grid h-10 w-10 place-items-center rounded-2xl bg-destructive/15 text-destructive">
                <AlertTriangle className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-display font-bold text-destructive">Hapus Akun Pengguna</h3>
                <p className="text-xs text-muted-foreground">
                  {confirmDeleteUser.email || confirmDeleteUser.full_name}
                </p>
              </div>
            </div>

            <div className="mt-4 rounded-2xl bg-destructive/10 p-3 text-xs text-destructive leading-relaxed">
              ⚠️ <strong>Peringatan Tindakan Permanen:</strong> Menghapus akun ini akan menghapus
              seluruh data profil, catatan jurnal emosi, postingan komunitas, sesi konsultasi AI,
              dan riwayat pengguna dari sistem secara permanen.
            </div>

            <p className="mt-3 text-xs text-muted-foreground">
              Apakah Anda benar-benar yakin ingin menghapus akun{" "}
              <strong>{confirmDeleteUser.full_name || confirmDeleteUser.email}</strong>?
            </p>

            <div className="mt-6 flex justify-end gap-2">
              <Button
                variant="outline"
                onClick={onCloseConfirmDelete}
                className="rounded-full"
                disabled={isProcessingAction}
              >
                Batal
              </Button>
              <Button
                onClick={onDeleteUser}
                variant="destructive"
                className="rounded-full"
                disabled={isProcessingAction}
              >
                {isProcessingAction ? "Menghapus…" : "Ya, Hapus Permanen"}
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

function UserProfileDetailModal({
  user,
  onClose,
  onResetAI,
  onOpenTierModal,
}: {
  user: UserProfile;
  onClose: () => void;
  onResetAI: () => void;
  onOpenTierModal: () => void;
}) {
  const avatarInitial = (user.full_name || user.email || "U")[0].toUpperCase();

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/60 p-4 backdrop-blur-sm animate-in fade-in duration-150">
      <div className="relative w-full max-w-lg rounded-3xl border border-border bg-card p-6 shadow-2xl">
        <button
          onClick={onClose}
          className="absolute right-4 top-4 grid h-8 w-8 place-items-center rounded-full bg-muted text-muted-foreground hover:bg-muted/80"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Modal Header */}
        <div className="flex items-center gap-3">
          <div
            className={`grid h-12 w-12 shrink-0 place-items-center rounded-2xl font-display text-lg font-bold ${
              user.isAdmin
                ? "bg-gradient-to-br from-purple-500 to-indigo-600 text-white"
                : user.membership_status === "premium"
                  ? "bg-gradient-to-br from-amber-400 to-orange-500 text-white"
                  : "bg-muted text-muted-foreground"
            }`}
          >
            {avatarInitial}
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="font-display text-lg font-bold">{user.full_name || "Tanpa Nama"}</h2>
              {user.isAdmin && (
                <span className="rounded-full bg-purple-500/15 px-2.5 py-0.5 text-[10px] font-bold text-purple-700 dark:text-purple-300">
                  Admin
                </span>
              )}
              {user.is_banned && (
                <span className="rounded-full bg-destructive/15 px-2.5 py-0.5 text-[10px] font-bold text-destructive">
                  Diblokir
                </span>
              )}
            </div>
            <p className="text-xs text-muted-foreground">{user.email}</p>
          </div>
        </div>

        {/* Activity Breakdown Grid */}
        <div className="mt-5 grid grid-cols-2 gap-3 text-xs sm:grid-cols-4">
          <div className="rounded-2xl border border-border/70 bg-primary/5 p-3 text-center">
            <p className="text-[11px] text-muted-foreground">Sesi Konsultasi AI</p>
            <p className="mt-1 font-display text-xl font-bold text-primary">
              {user.totalAiSessions ?? 0}
            </p>
          </div>
          <div className="rounded-2xl border border-border/70 bg-indigo-500/5 p-3 text-center">
            <p className="text-[11px] text-muted-foreground">Jurnal Emosi</p>
            <p className="mt-1 font-display text-xl font-bold text-indigo-600 dark:text-indigo-400">
              {user.totalJournals ?? 0}
            </p>
          </div>
          <div className="rounded-2xl border border-border/70 bg-teal-500/5 p-3 text-center">
            <p className="text-[11px] text-muted-foreground">Post/Komentar</p>
            <p className="mt-1 font-display text-xl font-bold text-teal-600 dark:text-teal-400">
              {user.totalCommunityActivity ?? 0}
            </p>
          </div>
          <div className="rounded-2xl border border-border/70 bg-amber-500/5 p-3 text-center">
            <p className="text-[11px] text-muted-foreground">Mentoring 1-on-1</p>
            <p className="mt-1 font-display text-xl font-bold text-amber-600 dark:text-amber-400">
              {user.totalBookings ?? 0}
            </p>
          </div>
        </div>

        {/* Account Details Box */}
        <div className="mt-4 space-y-2.5 rounded-2xl border border-border/70 bg-muted/30 p-4 text-xs">
          <div className="flex justify-between items-center">
            <span className="text-muted-foreground">Membership & Tier:</span>
            <div className="flex items-center gap-2">
              <span
                className={`font-bold uppercase ${
                  getEffectiveTier(user) === "premium"
                    ? "text-amber-600 dark:text-amber-400"
                    : getEffectiveTier(user) === "starter"
                      ? "text-blue-600 dark:text-blue-400"
                      : getEffectiveTier(user) === "basic"
                        ? "text-emerald-600 dark:text-emerald-400"
                        : "text-muted-foreground"
                }`}
              >
                {getEffectiveTier(user) === "premium"
                  ? "Premium VIP"
                  : getEffectiveTier(user) === "starter"
                    ? "Starter Plan"
                    : getEffectiveTier(user) === "basic"
                      ? "Basic Plan"
                      : "Free"}
              </span>
              <Button
                size="sm"
                variant="outline"
                onClick={onOpenTierModal}
                className="h-6 rounded-full px-2 text-[10px] text-amber-600 border-amber-500/30 hover:bg-amber-500/10"
              >
                <Crown className="h-3 w-3 mr-1" /> Ubah Tier
              </Button>
            </div>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-muted-foreground">Status Akun:</span>
            <span
              className={`font-bold ${user.is_banned ? "text-destructive" : "text-emerald-600"}`}
            >
              {user.is_banned ? "DIBLOKIR" : "AKTIF"}
            </span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-muted-foreground">Pemakaian Chat AI Hari Ini:</span>
            <div className="flex items-center gap-2">
              <span className="font-semibold">{user.daily_chat_count ?? 0} kali</span>
              {(user.daily_chat_count ?? 0) > 0 && (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={onResetAI}
                  className="h-6 rounded-full px-2 text-[10px]"
                >
                  <RotateCcw className="h-3 w-3 mr-1" /> Reset Limit
                </Button>
              )}
            </div>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-muted-foreground">Kadaluarsa Premium:</span>
            <span>
              {user.membership_expires_at
                ? new Date(user.membership_expires_at).toLocaleDateString("id-ID", {
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                  })
                : "—"}
            </span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-muted-foreground">Tanggal Registrasi:</span>
            <span>
              {new Date(user.created_at).toLocaleDateString("id-ID", {
                day: "numeric",
                month: "long",
                year: "numeric",
              })}
            </span>
          </div>
          <div className="flex justify-between items-center border-t border-border/50 pt-2 text-[11px]">
            <span className="text-muted-foreground">User ID:</span>
            <span className="font-mono text-[10px] text-muted-foreground select-all">
              {user.id}
            </span>
          </div>
        </div>

        <div className="mt-4 flex justify-between items-center">
          <p className="text-[10px] text-muted-foreground italic">
            🔒 Catatan jurnal emosi privat pengguna dirahasiakan demi etika privasi.
          </p>
          <Button variant="outline" onClick={onClose} className="rounded-full text-xs">
            Tutup
          </Button>
        </div>
      </div>
    </div>
  );
}
