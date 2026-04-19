import { createFileRoute, Outlet, useLocation, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Plus, Users, UserPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { BottomNav } from "@/components/BottomNav";
import { addFriend, getFriendBalances, getFriends, type FriendBalanceEntry, type FriendEntry } from "@/lib/auth-api";

export const Route = createFileRoute("/friends")({
  head: () => ({
    meta: [
      { title: "Friends — CashFlow" },
      { name: "description", content: "Manage your friends and settle debts." },
    ],
  }),
  component: FriendsPage,
});

function FriendsPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const [showForm, setShowForm] = useState(false);
  const [friends, setFriends] = useState<FriendEntry[]>([]);
  const [balances, setBalances] = useState<Record<number, FriendBalanceEntry>>({});
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadFriends() {
      try {
        const data = await getFriends();
        setFriends(data);
        const balanceData = await getFriendBalances();
        const mapped: Record<number, FriendBalanceEntry> = {};
        balanceData.forEach((entry) => {
          mapped[entry.friend_id] = entry;
        });
        setBalances(mapped);
      } catch (err) {
        const message = err instanceof Error ? err.message : "Failed to load friends.";
        setError(message);
      }
    }

    void loadFriends();
  }, []);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    setError("");
    setIsSaving(true);
    try {
      const created = await addFriend(name.trim(), email.trim());
      setFriends((prev) => [created, ...prev]);
      setBalances((prev) => ({
        ...prev,
        [created.id]: { friend_id: created.id, friend_name: created.name, you_owe: 0, owed_to_you: 0 },
      }));
      setName("");
      setEmail("");
      setShowForm(false);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to save friend.";
      setError(message);
    } finally {
      setIsSaving(false);
    }
  };

  if (location.pathname.startsWith("/friends/")) {
    return <Outlet />;
  }

  return (
    <div className="min-h-screen bg-background pb-24">
      <header className="flex items-center justify-between px-6 py-4">
        <h1 className="text-xl font-bold tracking-tight" style={{ fontFamily: "var(--font-display)" }}>
          Friends
        </h1>
        <Button size="sm" className="gap-1.5" onClick={() => setShowForm(!showForm)}>
          <Plus size={16} /> Add Friend
        </Button>
      </header>

      <div className="space-y-5 px-6">
        {showForm && (
          <form onSubmit={handleAdd} className="space-y-3 rounded-2xl border border-border bg-card p-5 shadow-sm">
            <div className="space-y-1.5">
              <label className="text-sm font-medium">Friend's Name</label>
              <Input
                placeholder="Jane Doe"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="h-11 rounded-xl"
                required
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium">Friend's Email</label>
              <Input
                type="email"
                placeholder="jane@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="h-11 rounded-xl"
              />
            </div>
            <Button type="submit" className="w-full" size="lg" disabled={isSaving}>
              {isSaving ? "Saving..." : "Add Friend"}
            </Button>
            {error ? <p className="text-sm text-danger">{error}</p> : null}
          </form>
        )}

        {friends.length === 0 ? (
          <div className="rounded-2xl border border-border bg-card p-10 text-center shadow-sm">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-secondary">
              <Users size={28} className="text-muted-foreground" />
            </div>
            <p className="mt-4 text-base font-semibold text-foreground">No friends yet</p>
            <p className="mt-1 text-sm text-muted-foreground">Add friends to split expenses and track balances</p>
            <Button className="mt-5 gap-2" onClick={() => setShowForm(true)}>
              <UserPlus size={16} /> Add Your First Friend
            </Button>
          </div>
        ) : (
          <div className="space-y-2">
            {friends.map((friend) => (
              <button
                key={friend.id}
                type="button"
                onClick={() => navigate({ to: "/friends/$friendId", params: { friendId: String(friend.id) } })}
                className="block w-full rounded-xl border border-border bg-card px-4 py-3 text-left shadow-sm"
              >
                <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary text-sm font-bold text-primary-foreground">
                  {friend.name.charAt(0).toUpperCase()}
                </div>
                <div>
                  <p className="text-sm font-semibold">{friend.name}</p>
                  {friend.email && <p className="text-xs text-muted-foreground">{friend.email}</p>}
                </div>
                </div>
                <div className="mt-2 grid grid-cols-2 gap-2 text-xs">
                  <div className="rounded-md bg-danger/10 px-2 py-1 text-danger">
                    You Owe: ₹{(balances[friend.id]?.you_owe ?? 0).toFixed(2)}
                  </div>
                  <div className="rounded-md bg-success/10 px-2 py-1 text-success">
                    Owed to You: ₹{(balances[friend.id]?.owed_to_you ?? 0).toFixed(2)}
                  </div>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      <BottomNav />
    </div>
  );
}
