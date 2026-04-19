import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";

export const Route = createFileRoute("/sign-up")({
  head: () => ({
    meta: [
      { title: "Sign Up — CashFlow" },
      { name: "description", content: "Create your CashFlow account." },
    ],
  }),
  component: SignUpRedirectPage,
});

function SignUpRedirectPage() {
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
