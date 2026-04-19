import { createFileRoute, Link } from "@tanstack/react-router";
import { Users, TrendingDown, TrendingUp, IndianRupee } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { BottomNav } from "@/components/BottomNav";
import { getExpenses, getFriendBalances, type ExpenseEntry, type FriendBalanceEntry } from "@/lib/auth-api";

export const Route = createFileRoute("/dashboard")({
  head: () => ({
    meta: [
      { title: "Dashboard — CashFlow" },
      { name: "description", content: "Your CashFlow dashboard." },
    ],
  }),
  component: DashboardPage,
});

function DashboardPage() {
  const [expenses, setExpenses] = useState<ExpenseEntry[]>([]);
  const [balances, setBalances] = useState<FriendBalanceEntry[]>([]);

  useEffect(() => {
    async function loadData() {
      try {
        const [expenseData, balanceData] = await Promise.all([getExpenses(), getFriendBalances()]);
        setExpenses(expenseData);
        setBalances(balanceData);
      } catch {
        // Keep fallback zero values if API call fails.
      }
    }

    void loadData();
  }, []);

  const totalExpenses = useMemo(
    () => expenses.reduce((sum, entry) => sum + entry.amount, 0),
    [expenses],
  );
  const totalYouOwe = useMemo(
    () => balances.reduce((sum, entry) => sum + entry.you_owe, 0),
    [balances],
  );
  const totalOwedToYou = useMemo(
    () => balances.reduce((sum, entry) => sum + entry.owed_to_you, 0),
    [balances],
  );

  return (
    <div className="min-h-screen bg-background pb-24">
      {/* Top Bar */}
      <header className="flex items-center justify-between px-6 py-4">
        <h1 className="text-xl font-bold tracking-tight" style={{ fontFamily: "var(--font-display)" }}>
          CashFlow
        </h1>
      </header>

      <div className="space-y-6 px-6">
        {/* Summary Cards */}
        <div className="grid grid-cols-1 gap-3">
          <div className="rounded-2xl border border-border bg-card p-5 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary">
                <IndianRupee size={18} className="text-primary-foreground" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total Expenses</p>
                <p className="text-2xl font-bold tracking-tight">₹{totalExpenses.toFixed(2)}</p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-2xl border border-border bg-card p-4 shadow-sm">
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-danger/15">
                  <TrendingDown size={16} className="text-danger" />
                </div>
                <p className="text-xs text-muted-foreground">You Owe</p>
              </div>
              <p className="mt-2 text-xl font-bold text-danger">₹{totalYouOwe.toFixed(2)}</p>
            </div>

            <div className="rounded-2xl border border-border bg-card p-4 shadow-sm">
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-success/15">
                  <TrendingUp size={16} className="text-success" />
                </div>
                <p className="text-xs text-muted-foreground">Owed to You</p>
              </div>
              <p className="mt-2 text-xl font-bold text-success">₹{totalOwedToYou.toFixed(2)}</p>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div>
          <h2 className="mb-3 text-sm font-semibold text-muted-foreground uppercase tracking-wide">
            Quick Actions
          </h2>
          <div className="flex gap-3">
            <Link to="/expenses" className="flex-1">
              <Button className="w-full gap-2" size="lg">
                My Expenses
              </Button>
            </Link>
            <Link to="/friends" className="flex-1">
              <Button variant="outline" className="w-full gap-2" size="lg">
                <Users size={18} /> My Friends
              </Button>
            </Link>
          </div>
        </div>

        {/* Friend Balances */}
        <div>
          <h2 className="mb-3 text-sm font-semibold text-muted-foreground uppercase tracking-wide">
            Friend Balances
          </h2>
          {balances.length === 0 ? (
            <div className="rounded-2xl border border-border bg-card p-8 text-center shadow-sm">
              <Users size={32} className="mx-auto text-muted-foreground/40" />
              <p className="mt-3 text-sm font-medium text-muted-foreground">No balances yet</p>
              <p className="mt-1 text-xs text-muted-foreground/70">Add friends and hisab entries to see balances here</p>
            </div>
          ) : (
            <div className="space-y-2">
              {balances.map((entry) => (
                <div key={entry.friend_id} className="rounded-xl border border-border bg-card px-4 py-3 shadow-sm">
                  <p className="text-sm font-semibold">{entry.friend_name}</p>
                  <div className="mt-2 grid grid-cols-2 gap-2 text-xs">
                    <p className="rounded-md bg-danger/10 px-2 py-1 text-danger">You Owe: ₹{entry.you_owe.toFixed(2)}</p>
                    <p className="rounded-md bg-success/10 px-2 py-1 text-success">Owed to You: ₹{entry.owed_to_you.toFixed(2)}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <BottomNav />
    </div>
  );
}
