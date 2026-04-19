import { createFileRoute, useParams } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { BottomNav } from "@/components/BottomNav";
import { addFriendHisab, deleteFriendHisab, getFriendHisab, getFriends, type FriendEntry, type FriendHisabEntry } from "@/lib/auth-api";

export const Route = createFileRoute("/friends/$friendId")({
  head: () => ({
    meta: [
      { title: "Friend Hisab — CashFlow" },
      { name: "description", content: "Track hisab with a friend." },
    ],
  }),
  component: FriendHisabPage,
});

function FriendHisabPage() {
  const { friendId } = useParams({ from: "/friends/$friendId" });
  const parsedFriendId = Number(friendId);
  const [friend, setFriend] = useState<FriendEntry | null>(null);
  const [entries, setEntries] = useState<FriendHisabEntry[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("General");
  const [direction, setDirection] = useState<"you_owe" | "owed_to_you">("you_owe");
  const [entryDate, setEntryDate] = useState(new Date().toISOString().split("T")[0]);
  const [isSaving, setIsSaving] = useState(false);
  const [deletingHisabId, setDeletingHisabId] = useState<number | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadData() {
      try {
        const [friendData, hisabData] = await Promise.all([getFriends(), getFriendHisab(parsedFriendId)]);
        setFriend(friendData.find((item) => item.id === parsedFriendId) ?? null);
        setEntries(hisabData);
      } catch (err) {
        const message = err instanceof Error ? err.message : "Failed to load friend hisab.";
        setError(message);
      }
    }

    if (Number.isFinite(parsedFriendId)) {
      void loadData();
    }
  }, [parsedFriendId]);

  const youOweTotal = useMemo(
    () => entries.filter((entry) => entry.direction === "you_owe").reduce((sum, entry) => sum + entry.amount, 0),
    [entries],
  );
  const owedToYouTotal = useMemo(
    () => entries.filter((entry) => entry.direction === "owed_to_you").reduce((sum, entry) => sum + entry.amount, 0),
    [entries],
  );

  const handleAddHisab = async (event: React.FormEvent) => {
    event.preventDefault();
    const parsedAmount = Number(amount);
    if (!description.trim() || !Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      setError("Please fill valid description and amount.");
      return;
    }

    setError("");
    setIsSaving(true);
    try {
      const created = await addFriendHisab({
        friend_id: parsedFriendId,
        description: description.trim(),
        amount: parsedAmount,
        category,
        direction,
        entry_date: entryDate,
      });
      setEntries((prev) => [created, ...prev]);
      setDescription("");
      setAmount("");
      setCategory("General");
      setDirection("you_owe");
      setEntryDate(new Date().toISOString().split("T")[0]);
      setShowForm(false);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to add hisab.";
      setError(message);
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteHisab = async (entryId: number) => {
    setError("");
    setDeletingHisabId(entryId);
    try {
      await deleteFriendHisab(entryId);
      setEntries((prev) => prev.filter((entry) => entry.id !== entryId));
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to delete hisab entry.";
      setError(message);
    } finally {
      setDeletingHisabId(null);
    }
  };

  return (
    <div className="min-h-screen bg-background pb-24">
      <header className="flex items-center justify-between px-6 py-4">
        <h1 className="text-xl font-bold tracking-tight" style={{ fontFamily: "var(--font-display)" }}>
          {friend?.name ?? "Friend"}
        </h1>
        <Button size="sm" className="gap-1.5" onClick={() => setShowForm((prev) => !prev)}>
          <Plus size={16} /> Add Hisab
        </Button>
      </header>

      <div className="space-y-5 px-6">
        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-2xl border border-border bg-card p-4 shadow-sm">
            <p className="text-xs text-muted-foreground">You Owe</p>
            <p className="mt-1 text-2xl font-bold text-danger">₹{youOweTotal.toFixed(2)}</p>
          </div>
          <div className="rounded-2xl border border-border bg-card p-4 shadow-sm">
            <p className="text-xs text-muted-foreground">Owed to You</p>
            <p className="mt-1 text-2xl font-bold text-success">₹{owedToYouTotal.toFixed(2)}</p>
          </div>
        </div>

        {showForm ? (
          <form onSubmit={handleAddHisab} className="space-y-3 rounded-2xl border border-border bg-card p-5 shadow-sm">
            <Input
              placeholder="Description"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              className="h-11 rounded-xl"
              required
            />
            <Input
              type="number"
              min="0"
              step="0.01"
              placeholder="Amount"
              value={amount}
              onChange={(event) => setAmount(event.target.value)}
              className="h-11 rounded-xl"
              required
            />
            <Input
              placeholder="Category"
              value={category}
              onChange={(event) => setCategory(event.target.value)}
              className="h-11 rounded-xl"
            />
            <Input
              type="date"
              value={entryDate}
              onChange={(event) => setEntryDate(event.target.value)}
              className="h-11 rounded-xl"
            />
            <select
              value={direction}
              onChange={(event) => setDirection(event.target.value as "you_owe" | "owed_to_you")}
              className="flex h-11 w-full rounded-xl border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <option value="you_owe">You Owe</option>
              <option value="owed_to_you">Owed to You</option>
            </select>
            <Button type="submit" className="w-full" size="lg" disabled={isSaving}>
              {isSaving ? "Saving..." : "Add Hisab"}
            </Button>
          </form>
        ) : null}

        {error ? <p className="text-sm text-danger">{error}</p> : null}

        <div className="space-y-2">
          {entries.length === 0 ? (
            <div className="rounded-xl border border-border bg-card px-4 py-6 text-center text-sm text-muted-foreground shadow-sm">
              No hisab entries yet.
            </div>
          ) : (
            entries.map((entry) => (
              <div key={entry.id} className="rounded-xl border border-border bg-card px-4 py-3 shadow-sm">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-semibold">{entry.description}</p>
                  <div className="flex items-center gap-2">
                    <p className={`text-sm font-bold ${entry.direction === "you_owe" ? "text-danger" : "text-success"}`}>
                      ₹{entry.amount.toFixed(2)}
                    </p>
                    <button
                      type="button"
                      onClick={() => handleDeleteHisab(entry.id)}
                      disabled={deletingHisabId === entry.id}
                      className="rounded-md p-1 text-danger hover:bg-danger/10 disabled:opacity-50"
                      aria-label="Delete hisab entry"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
                <p className="mt-1 text-xs text-muted-foreground">
                  {entry.category || "General"} · {entry.entry_date} · {entry.direction === "you_owe" ? "You Owe" : "Owed to You"}
                </p>
              </div>
            ))
          )}
        </div>
      </div>

      <BottomNav />
    </div>
  );
}
