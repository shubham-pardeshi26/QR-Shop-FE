import { useState } from "react";
import type { FormEvent, ReactNode } from "react";

import { useAuth } from "../lib/auth";
import type { Role } from "../lib/types";
import { Button, Card, ErrorText, Field, GhostButton, Spinner, TextInput } from "./ui";

// Wraps a portal: shows a login form until the user is authenticated with one
// of the required role(s), then renders the portal content.
export function LoginGate({
  role,
  title,
  children,
}: {
  role: Role | Role[];
  title: string;
  children: ReactNode;
}) {
  const { session, profile, loading, signIn, signOut } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const allowed = Array.isArray(role) ? role : [role];

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    const result = await signIn(email, password);
    if (result.error) setError(result.error);
    setSubmitting(false);
  }

  if (loading) return <Spinner />;

  if (!session || !profile) {
    return (
      <div className="mx-auto flex min-h-screen max-w-sm flex-col justify-center gap-4 p-6">
        <h1 className="text-center text-2xl font-bold">{title}</h1>
        <Card>
          <form onSubmit={onSubmit} className="space-y-3">
            <Field label="Email">
              <TextInput type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
            </Field>
            <Field label="Password">
              <TextInput
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </Field>
            <ErrorText>{error}</ErrorText>
            <Button type="submit" disabled={submitting} className="w-full">
              {submitting ? "Signing in…" : "Sign in"}
            </Button>
          </form>
        </Card>
      </div>
    );
  }

  if (!allowed.includes(profile.role)) {
    return (
      <div className="mx-auto flex min-h-screen max-w-sm flex-col items-center justify-center gap-3 p-6 text-center">
        <p>
          Signed in as <b>{profile.role}</b>, but this area requires <b>{allowed.join(" or ")}</b>.
        </p>
        <GhostButton onClick={() => signOut()}>Sign out</GhostButton>
      </div>
    );
  }

  return <>{children}</>;
}
