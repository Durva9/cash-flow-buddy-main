import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Receipt, Users, BarChart3 } from "lucide-react";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "CashFlow — Track Expenses. Split with Friends." },
      { name: "description", content: "Simple expense tracking and friend money management. Never forget who owes what." },
      { property: "og:title", content: "CashFlow — Track Expenses. Split with Friends." },
      { property: "og:description", content: "Simple expense tracking and friend money management." },
    ],
  }),
  component: LandingPage,
});

const features = [
  {
    icon: Receipt,
    title: "Expense Tracking",
    description: "Log every expense with categories, dates, and amounts. Stay on top of your spending.",
    iconBg: "bg-primary",
    iconColor: "text-primary-foreground",
  },
  {
    icon: Users,
    title: "Friend Settlements",
    description: "Track who owes what. Settle up with friends easily and never argue about money.",
    iconBg: "bg-success",
    iconColor: "text-success-foreground",
  },
  {
    icon: BarChart3,
    title: "Smart Insights",
    description: "Visualize spending by category. Understand where your money goes each month.",
    iconBg: "bg-danger",
    iconColor: "text-primary-foreground",
  },
];

function LandingPage() {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      {/* Header */}
      <header className="flex items-center justify-between px-6 py-4">
        <h2 className="text-xl font-bold tracking-tight" style={{ fontFamily: "var(--font-display)" }}>
          CashFlow
        </h2>
        <Link to="/sign-in">
          <Button variant="ghost" size="sm">Sign In</Button>
        </Link>
      </header>

      {/* Hero */}
      <main className="flex flex-1 flex-col items-center justify-center px-6 pb-16 text-center">
        <div className="mx-auto max-w-md">
          <h1 className="text-4xl font-bold leading-tight tracking-tight sm:text-5xl" style={{ fontFamily: "var(--font-display)" }}>
            Track Expenses.{" "}
            <span className="block">Split with Friends.</span>
          </h1>
          <p className="mt-4 text-base text-muted-foreground leading-relaxed">
            Simple expense tracking and friend money management. Never forget who owes what.
          </p>
          <Link to="/sign-up" className="mt-8 inline-block">
            <Button size="lg" className="gap-2 text-base">
              Get Started <ArrowRight size={18} />
            </Button>
          </Link>
        </div>

        {/* Feature Cards */}
        <div className="mt-16 grid w-full max-w-md gap-4">
          {features.map((feature) => (
            <div
              key={feature.title}
              className="flex items-start gap-4 rounded-2xl border border-border bg-card p-5 shadow-sm transition-shadow hover:shadow-md"
            >
              <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${feature.iconBg}`}>
                <feature.icon size={20} className={feature.iconColor} />
              </div>
              <div className="text-left">
                <h3 className="font-semibold text-foreground">{feature.title}</h3>
                <p className="mt-1 text-sm text-muted-foreground leading-relaxed">{feature.description}</p>
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
