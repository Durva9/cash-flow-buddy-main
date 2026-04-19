import { createFileRoute } from "@tanstack/react-router";
import { PlusCircle, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { BottomNav } from "@/components/BottomNav";
import { addReceivedMoney, deleteReceivedMoney, getReceivedMoney, type ReceivedMoneyEntry } from "@/lib/auth-api";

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
  const [amountInput, setAmountInput] = useState("");
  const [receivedFrom, setReceivedFrom] = useState("");
  const [paymentMode, setPaymentMode] = useState<"cash" | "online">("cash");
  const [receivedOn, setReceivedOn] = useState(new Date().toISOString().split("T")[0]);
  const [receivedEntries, setReceivedEntries] = useState<ReceivedMoneyEntry[]>([]);
  const [isSaving, setIsSaving] = useState(false);
  const [deletingEntryId, setDeletingEntryId] = useState<number | null>(null);
  const [error, setError] = useState("");

  const userName = "Durva";

  useEffect(() => {
    async function loadReceivedMoney() {
      try {
        const data = await getReceivedMoney();
        setReceivedEntries(data);
      } catch (err) {
        const message = err instanceof Error ? err.message : "Failed to load received money.";
        setError(message);
      }
    }

    void loadReceivedMoney();
  }, []);

  const totalReceived = receivedEntries.reduce((sum, entry) => sum + entry.amount, 0);

  const handleAddAmount = async () => {
    const parsedAmount = Number(amountInput);
    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      setError("Please enter a valid amount.");
      return;
    }
    if (!receivedFrom.trim()) {
      setError("Please enter who gave you the money.");
      return;
    }
    if (!receivedOn) {
      setError("Please select received date.");
      return;
    }

    setError("");
    setIsSaving(true);
    try {
      const createdEntry = await addReceivedMoney(
        parsedAmount,
        receivedFrom.trim(),
        paymentMode,
        receivedOn,
      );
      setReceivedEntries((prev) => [createdEntry, ...prev]);
      setAmountInput("");
      setReceivedFrom("");
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to save received money.";
      setError(message);
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteReceivedMoney = async (entryId: number) => {
    setError("");
    setDeletingEntryId(entryId);
    try {
      await deleteReceivedMoney(entryId);
      setReceivedEntries((prev) => prev.filter((entry) => entry.id !== entryId));
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to delete received money entry.";
      setError(message);
    } finally {
      setDeletingEntryId(null);
    }
  };

  return (
    <div className="min-h-screen bg-background pb-24">
      <header className="px-6 py-4">
        <h1 className="text-xl font-bold tracking-tight" style={{ fontFamily: "var(--font-display)" }}>
          Profile
        </h1>
      </header>

      <div className="space-y-5 px-6">
        <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">
          <p className="text-sm text-muted-foreground">Name</p>
          <h2 className="mt-1 text-2xl font-bold" style={{ fontFamily: "var(--font-display)" }}>
            {userName}
          </h2>
        </div>

        <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">
          <p className="text-sm text-muted-foreground">Money Received</p>
          <p className="mt-1 text-3xl font-bold text-success">₹{totalReceived.toFixed(2)}</p>
          <div className="mt-4 flex gap-2">
            <Input
              type="number"
              min="0"
              step="0.01"
              placeholder="Enter amount"
              value={amountInput}
              onChange={(e) => setAmountInput(e.target.value)}
              className="h-11"
            />
            <Input
              type="text"
              placeholder="Received from"
              value={receivedFrom}
              onChange={(e) => setReceivedFrom(e.target.value)}
              className="h-11"
            />
          </div>
          <div className="mt-2 flex gap-2">
            <Input
              type="date"
              value={receivedOn}
              onChange={(e) => setReceivedOn(e.target.value)}
              className="h-11"
            />
            <select
              value={paymentMode}
              onChange={(e) => setPaymentMode(e.target.value as "cash" | "online")}
              className="flex h-11 w-full rounded-xl border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <option value="cash">Cash</option>
              <option value="online">Online</option>
            </select>
            <Button className="h-11 px-4" onClick={handleAddAmount} disabled={isSaving}>
              <PlusCircle size={16} />
              {isSaving ? "Saving..." : "Add"}
            </Button>
          </div>
          {error ? <p className="mt-3 text-sm text-danger">{error}</p> : null}
        </div>

        {receivedEntries.length > 0 ? (
          <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">
            <p className="mb-2 text-sm text-muted-foreground">Added Amounts</p>
            <div className="space-y-1">
              {receivedEntries.map((entry) => (
                <div key={entry.id} className="rounded-lg border border-border px-3 py-2">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-semibold">+ ₹{entry.amount.toFixed(2)}</p>
                    <button
                      type="button"
                      onClick={() => handleDeleteReceivedMoney(entry.id)}
                      disabled={deletingEntryId === entry.id}
                      className="rounded-md p-1 text-danger hover:bg-danger/10 disabled:opacity-50"
                      aria-label="Delete received money entry"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                  <p className="text-xs text-muted-foreground">{entry.received_from} · {entry.payment_mode} · {entry.received_on}</p>
                </div>
              ))}
            </div>
          </div>
        ) : null}
      </div>

      <BottomNav />
    </div>
  );
}
