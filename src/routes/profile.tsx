import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { LogOut, Calendar } from "lucide-react";
import { Button } from "@/components/ui/button";
import { BottomNav } from "@/components/BottomNav";

export const Route = createFileRoute("/profile")({
  head: () => ({
    meta: [
      { title: "Profile — CashFlow" },
      { name: "description", content: "Your CashFlow profile." },
    ],
  }),
  component: ProfilePage,
});

function ProfilePage() {
  const navigate = useNavigate();

  const handleLogout = () => {
    navigate({ to: "/" });
  };

  return (
    <div className="min-h-screen bg-background pb-24">
      <header className="px-6 py-4">
        <h1 className="text-xl font-bold tracking-tight" style={{ fontFamily: "var(--font-display)" }}>
          Profile
        </h1>
      </header>

      <div className="space-y-5 px-6">
        {/* Avatar & Info */}
        <div className="flex flex-col items-center rounded-2xl border border-border bg-card p-8 shadow-sm">
          <div className="flex h-20 w-20 items-center justify-center rounded-full bg-primary text-2xl font-bold text-primary-foreground">
            U
          </div>
          <h2 className="mt-4 text-lg font-bold" style={{ fontFamily: "var(--font-display)" }}>
            User
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">user@example.com</p>
        </div>

        {/* Member Since */}
        <div className="flex items-center gap-3 rounded-2xl border border-border bg-card p-5 shadow-sm">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-secondary">
            <Calendar size={18} className="text-foreground" />
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Member Since</p>
            <p className="text-sm font-semibold">{new Date().toLocaleDateString("en-IN", { month: "long", year: "numeric" })}</p>
          </div>
        </div>

        {/* Logout */}
        <Button
          variant="destructive"
          className="w-full gap-2"
          size="lg"
          onClick={handleLogout}
        >
          <LogOut size={18} /> Logout
        </Button>
      </div>

      <BottomNav />
    </div>
  );
}
