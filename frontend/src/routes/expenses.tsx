import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Plus, PieChart, Receipt, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { BottomNav } from "@/components/BottomNav";
import { addExpense, deleteExpense, getExpenses, type ExpenseEntry } from "@/lib/auth-api";

export const Route = createFileRoute("/expenses")({
  head: () => ({
    meta: [
      { title: "My Expenses — CashFlow" },
      { name: "description", content: "Track and manage your expenses." },
    ],
  }),
  component: ExpensesPage,
});

const categories = ["Food", "Transport", "Shopping", "Entertainment", "Bills", "Health", "Education", "Other"];

function ExpensesPage() {
  const [showForm, setShowForm] = useState(false);
  const [expenses, setExpenses] = useState<ExpenseEntry[]>([]);
  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("Food");
  const [paymentMode, setPaymentMode] = useState<"cash" | "online">("cash");
  const [spentOn, setSpentOn] = useState(new Date().toISOString().split("T")[0]);
  const [isSaving, setIsSaving] = useState(false);
  const [deletingExpenseId, setDeletingExpenseId] = useState<number | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadExpenses() {
      try {
        const data = await getExpenses();
        setExpenses(data);
      } catch (err) {
        const message = err instanceof Error ? err.message : "Failed to load expenses.";
        setError(message);
      }
    }

    void loadExpenses();
  }, []);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!description.trim() || !amount) return;

    setError("");
    setIsSaving(true);
    try {
      const created = await addExpense(description.trim(), parseFloat(amount), category, paymentMode, spentOn);
      setExpenses((prev) => [created, ...prev]);
      setDescription("");
      setAmount("");
      setCategory("Food");
      setPaymentMode("cash");
      setSpentOn(new Date().toISOString().split("T")[0]);
      setShowForm(false);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to save expense.";
      setError(message);
    } finally {
      setIsSaving(false);
    }
  };

  const total = expenses.reduce((sum, e) => sum + e.amount, 0);
  const cashTotal = expenses
    .filter((e) => e.payment_mode === "cash")
    .reduce((sum, e) => sum + e.amount, 0);
  const onlineTotal = expenses
    .filter((e) => e.payment_mode === "online")
    .reduce((sum, e) => sum + e.amount, 0);

  const handleDeleteExpense = async (expenseId: number) => {
    setError("");
    setDeletingExpenseId(expenseId);
    try {
      await deleteExpense(expenseId);
      setExpenses((prev) => prev.filter((entry) => entry.id !== expenseId));
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to delete expense.";
      setError(message);
    } finally {
      setDeletingExpenseId(null);
    }
  };

  return (
    <div className="min-h-screen bg-background pb-24">
      <header className="flex items-center justify-between px-6 py-4">
        <h1 className="text-xl font-bold tracking-tight" style={{ fontFamily: "var(--font-display)" }}>
          My Expenses
        </h1>
        <Button size="sm" className="gap-1.5" onClick={() => setShowForm(!showForm)}>
          <Plus size={16} /> Add Expense
        </Button>
      </header>

      <div className="space-y-5 px-6">
        {/* Add Form */}
        {showForm && (
          <form onSubmit={handleAdd} className="space-y-3 rounded-2xl border border-border bg-card p-5 shadow-sm">
            <div className="space-y-1.5">
              <label className="text-sm font-medium">Description</label>
              <Input
                placeholder="What did you spend on?"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="h-11 rounded-xl"
                required
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium">Amount (₹)</label>
              <Input
                type="number"
                min="0"
                step="0.01"
                placeholder="0.00"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="h-11 rounded-xl"
                required
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="flex h-11 w-full rounded-xl border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {categories.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium">Mode</label>
              <select
                value={paymentMode}
                onChange={(e) => setPaymentMode(e.target.value as "cash" | "online")}
                className="flex h-11 w-full rounded-xl border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <option value="cash">Cash</option>
                <option value="online">Online</option>
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium">Date</label>
              <Input
                type="date"
                value={spentOn}
                onChange={(e) => setSpentOn(e.target.value)}
                className="h-11 rounded-xl"
                required
              />
            </div>
            <Button type="submit" className="w-full" size="lg" disabled={isSaving}>
              {isSaving ? "Saving..." : "Add Expense"}
            </Button>
            {error ? <p className="text-sm text-danger">{error}</p> : null}
          </form>
        )}

        {/* Spending by Category */}
        <div>
          <h2 className="mb-3 text-sm font-semibold text-muted-foreground uppercase tracking-wide">
            Spending by Category
          </h2>
          {expenses.length === 0 ? (
            <div className="rounded-2xl border border-border bg-card p-8 text-center shadow-sm">
              <PieChart size={32} className="mx-auto text-muted-foreground/40" />
              <p className="mt-3 text-sm font-medium text-muted-foreground">No expenses yet</p>
              <p className="mt-1 text-xs text-muted-foreground/70">Add your first expense to see insights</p>
            </div>
          ) : (
            <div className="space-y-2">
              {Object.entries(
                expenses.reduce<Record<string, number>>((acc, e) => {
                  const key = e.category || "Other";
                  acc[key] = (acc[key] || 0) + e.amount;
                  return acc;
                }, {})
              ).map(([cat, catTotal]) => (
                <div key={cat} className="flex items-center justify-between rounded-xl border border-border bg-card px-4 py-3">
                  <span className="text-sm font-medium">{cat}</span>
                  <span className="text-sm font-bold">₹{catTotal.toFixed(2)}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Payment Mode Summary */}
        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-2xl border border-border bg-card p-4 shadow-sm">
            <p className="text-sm text-muted-foreground">Online Used</p>
            <p className="mt-1 text-2xl font-bold text-success">₹{onlineTotal.toFixed(2)}</p>
          </div>
          <div className="rounded-2xl border border-border bg-card p-4 shadow-sm">
            <p className="text-sm text-muted-foreground">Cash Used</p>
            <p className="mt-1 text-2xl font-bold text-primary">₹{cashTotal.toFixed(2)}</p>
          </div>
        </div>

        {/* Summary */}
        <div className="rounded-2xl border border-border bg-card p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Total Spent</p>
              <p className="text-2xl font-bold">₹{total.toFixed(2)}</p>
            </div>
            <div className="text-right">
              <p className="text-sm text-muted-foreground">Total Expenses</p>
              <p className="text-2xl font-bold">{expenses.length}</p>
            </div>
          </div>
        </div>

        {/* Expense List */}
        {expenses.length > 0 && (
          <div className="space-y-2">
            {expenses.map((expense) => (
              <div key={expense.id} className="flex items-center justify-between rounded-xl border border-border bg-card px-4 py-3 shadow-sm">
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-secondary">
                    <Receipt size={16} className="text-foreground" />
                  </div>
                  <div>
                    <p className="text-sm font-medium">{expense.title}</p>
                    <p className="text-xs text-muted-foreground">
                      {expense.category || "Other"} · {expense.payment_mode} · {expense.spent_on}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <p className="text-sm font-bold">₹{expense.amount.toFixed(2)}</p>
                  <button
                    type="button"
                    onClick={() => handleDeleteExpense(expense.id)}
                    disabled={deletingExpenseId === expense.id}
                    className="rounded-md p-1 text-danger hover:bg-danger/10 disabled:opacity-50"
                    aria-label="Delete expense"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <BottomNav />
    </div>
  );
}
