import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Plus, PieChart, Receipt } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { BottomNav } from "@/components/BottomNav";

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

interface Expense {
  id: string;
  description: string;
  amount: number;
  category: string;
  date: string;
}

function ExpensesPage() {
  const [showForm, setShowForm] = useState(false);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("Food");
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!description.trim() || !amount) return;
    const newExpense: Expense = {
      id: crypto.randomUUID(),
      description: description.trim(),
      amount: parseFloat(amount),
      category,
      date,
    };
    setExpenses([newExpense, ...expenses]);
    setDescription("");
    setAmount("");
    setCategory("Food");
    setShowForm(false);
  };

  const total = expenses.reduce((sum, e) => sum + e.amount, 0);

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
              <label className="text-sm font-medium">Date</label>
              <Input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="h-11 rounded-xl"
              />
            </div>
            <Button type="submit" className="w-full" size="lg">
              Add Expense
            </Button>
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
                  acc[e.category] = (acc[e.category] || 0) + e.amount;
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
                    <p className="text-sm font-medium">{expense.description}</p>
                    <p className="text-xs text-muted-foreground">{expense.category} · {expense.date}</p>
                  </div>
                </div>
                <p className="text-sm font-bold">₹{expense.amount.toFixed(2)}</p>
              </div>
            ))}
          </div>
        )}
      </div>

      <BottomNav />
    </div>
  );
}
