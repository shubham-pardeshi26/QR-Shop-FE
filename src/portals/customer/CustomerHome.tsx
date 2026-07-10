import { useState } from "react";
import type { ReactNode } from "react";
import { useParams } from "react-router-dom";
import { useMutation, useQuery } from "@tanstack/react-query";

import { Button, Card, ErrorText, Field, GhostButton, Spinner, TextInput } from "../../components/ui";
import GameHost from "../../games/GameHost";
import { api } from "../../lib/api";
import { setCustomerToken } from "../../lib/customerSession";
import { errorMessage } from "../../lib/errors";
import type { GamePublic, PlayResult, ShopWithGames, StartOut } from "../../lib/types";

export default function CustomerHome() {
  const { slug } = useParams();
  const shopQ = useQuery({
    queryKey: ["public-shop", slug],
    queryFn: async () => (await api.get<ShopWithGames>(`/public/s/${slug}`)).data,
    enabled: !!slug,
  });

  const [registered, setRegistered] = useState(false);
  const [active, setActive] = useState<StartOut | null>(null);

  const shell = (children: ReactNode) => (
    <div className="mx-auto flex min-h-screen max-w-md flex-col gap-5 bg-gradient-to-b from-indigo-50 to-white p-6">
      {children}
    </div>
  );

  if (shopQ.isLoading) return shell(<Spinner />);
  if (shopQ.isError || !shopQ.data)
    return shell(<p className="text-center text-gray-500">Shop not found.</p>);

  const { shop, games } = shopQ.data;
  const branding = shop.branding as { logo_url?: string; primary_color?: string };

  return shell(
    <>
      <header className="text-center">
        {branding.logo_url && (
          <img src={branding.logo_url} alt="" className="mx-auto mb-2 h-16 object-contain" />
        )}
        <h1 className="text-2xl font-bold" style={{ color: branding.primary_color ?? "#4338ca" }}>
          {shop.name}
        </h1>
        <p className="text-xs text-gray-400">Play &amp; win a reward while you wait 🎉</p>
      </header>

      {!registered ? (
        <RegisterForm slug={slug!} onDone={() => setRegistered(true)} />
      ) : active ? (
        <PlayScreen active={active} onExit={() => setActive(null)} />
      ) : (
        <GameMenu games={games} onStart={setActive} />
      )}
    </>,
  );
}

function RegisterForm({ slug, onDone }: { slug: string; onDone: () => void }) {
  const [form, setForm] = useState({ name: "", phone: "" });
  const [error, setError] = useState<string | null>(null);

  const mutation = useMutation({
    mutationFn: async () =>
      (await api.post<{ session_token?: string }>(`/public/s/${slug}/register`, form)).data,
    onSuccess: (data) => {
      if (data.session_token) setCustomerToken(data.session_token);
      onDone();
    },
    onError: (e: unknown) => setError(errorMessage(e)),
  });

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!form.name.trim()) {
      setError("Please enter your name");
      return;
    }
    if (form.phone.length !== 10) {
      setError("Please enter a valid 10-digit phone number");
      return;
    }
    setError(null);
    mutation.mutate();
  }

  return (
    <Card>
      <form onSubmit={onSubmit} className="space-y-3">
        <Field label="Your name">
          <TextInput value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
        </Field>
        <Field label="Phone number">
          <TextInput
            type="tel"
            inputMode="numeric"
            autoComplete="tel"
            maxLength={10}
            placeholder="10-digit number"
            value={form.phone}
            onChange={(e) =>
              setForm({ ...form, phone: e.target.value.replace(/\D/g, "").slice(0, 10) })
            }
            required
          />
        </Field>
        <ErrorText>{error}</ErrorText>
        <Button type="submit" disabled={mutation.isPending} className="w-full py-3 text-base">
          {mutation.isPending ? "…" : "Start playing"}
        </Button>
      </form>
    </Card>
  );
}

function GameMenu({ games, onStart }: { games: GamePublic[]; onStart: (s: StartOut) => void }) {
  const [error, setError] = useState<string | null>(null);
  const mutation = useMutation({
    mutationFn: async (gameId: string) =>
      (await api.post<StartOut>(`/public/play/games/${gameId}/start`, {})).data,
    onSuccess: (data) => onStart(data),
    onError: (e: unknown) => setError(errorMessage(e)),
  });

  if (games.length === 0) {
    return <p className="text-center text-gray-500">No games available right now.</p>;
  }

  return (
    <div className="space-y-3">
      <h2 className="text-center text-sm font-medium text-gray-500">Pick a game</h2>
      <ErrorText>{error}</ErrorText>
      <div className="grid grid-cols-2 gap-3">
        {games.map((g) => (
          <button
            key={g.id}
            disabled={mutation.isPending}
            onClick={() => mutation.mutate(g.id)}
            className="rounded-xl border border-indigo-200 bg-white p-5 text-center font-medium shadow-sm hover:bg-indigo-50 disabled:opacity-50"
          >
            {g.name}
          </button>
        ))}
      </div>
    </div>
  );
}

function PlayScreen({ active, onExit }: { active: StartOut; onExit: () => void }) {
  // Never rejects: on failure we return a result carrying the error message, so
  // no game component can soft-lock waiting on a thrown promise. The user reads
  // the message and taps "← Back" to retry.
  const onFinish = async (score?: number): Promise<PlayResult> => {
    try {
      const { data } = await api.post<PlayResult>(
        `/public/play/sessions/${active.session_id}/complete`,
        { score: score ?? null },
      );
      return data;
    } catch (e) {
      return { coupon: null, prize_label: null, message: errorMessage(e) };
    }
  };

  return (
    <div className="space-y-4">
      <GhostButton onClick={onExit}>← Back</GhostButton>
      <h2 className="text-center text-lg font-semibold">{active.game.name}</h2>
      <GameHost
        slug={active.game.type_slug}
        gameId={active.game.id}
        segments={active.segments}
        onFinish={onFinish}
      />
    </div>
  );
}
