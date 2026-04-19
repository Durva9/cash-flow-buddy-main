import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";

export const Route = createFileRoute("/sign-in")({
  head: () => ({
    meta: [
      { title: "Sign In — CashFlow" },
      { name: "description", content: "Sign in to your CashFlow account." },
    ],
  }),
  component: SignInRedirectPage,
});

function SignInRedirectPage() {
  const navigate = useNavigate();

  useEffect(() => {
    navigate({ to: "/profile" });
  }, [navigate]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background text-sm text-muted-foreground">
      Redirecting to profile...
    </div>
  );
}
