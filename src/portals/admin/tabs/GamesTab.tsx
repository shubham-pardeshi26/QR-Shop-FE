import { useState } from "react";
import type { FormEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import {
  Button,
  Card,
  DangerButton,
  ErrorText,
  Field,
  GhostButton,
  Select,
  Spinner,
  TextInput,
} from "../../../components/ui";
import { api } from "../../../lib/api";
import { errorMessage } from "../../../lib/errors";
import type { CatalogItem, Game, PrizeStrategy, PrizeTier } from "../../../lib/types";

export default function GamesTab() {
  const games = useQuery({
    queryKey: ["admin-games"],
    queryFn: async () => (await api.get<Game[]>("/admin/games")).data,
  });

  return (
    <div className="space-y-4">
      <AddGame />
      {games.isLoading ? (
        <Spinner />
      ) : games.data && games.data.length > 0 ? (
        games.data.map((g) => <GameRow key={g.id} game={g} />)
      ) : (
        <p className="text-sm text-gray-400">No games yet — add one above.</p>
      )}
    </div>
  );
}

function AddGame() {
  const qc = useQueryClient();
  const catalog = useQuery({
    queryKey: ["admin-catalog"],
    queryFn: async () => (await api.get<CatalogItem[]>("/admin/game-catalog")).data,
  });
  const [slug, setSlug] = useState("");
  const [error, setError] = useState<string | null>(null);

  const mutation = useMutation({
    mutationFn: async () => (await api.post<Game>("/admin/games", { type_slug: slug })).data,
    onSuccess: () => {
      setSlug("");
      setError(null);
      qc.invalidateQueries({ queryKey: ["admin-games"] });
    },
    onError: (e: unknown) => setError(errorMessage(e)),
  });

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (slug) mutation.mutate();
  }

  return (
    <Card>
      <form onSubmit={onSubmit} className="flex items-end gap-3">
        <div className="flex-1">
          <Field label="Add a game">
            <Select value={slug} onChange={(e) => setSlug(e.target.value)}>
              <option value="">Select a game type…</option>
              {catalog.data?.map((c) => (
                <option key={c.slug} value={c.slug}>
                  {c.name} ({c.default_prize_strategy})
                  {c.is_placeholder ? " — placeholder" : ""}
                </option>
              ))}
            </Select>
          </Field>
        </div>
        <Button type="submit" disabled={!slug || mutation.isPending}>
          {mutation.isPending ? "Adding…" : "Add"}
        </Button>
      </form>
      <ErrorText>{error}</ErrorText>
    </Card>
  );
}

function GameRow({ game }: { game: Game }) {
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);

  const toggle = useMutation({
    mutationFn: async () =>
      (await api.patch<Game>(`/admin/games/${game.id}`, { enabled: !game.enabled })).data,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin-games"] }),
  });
  const del = useMutation({
    mutationFn: async () => api.delete(`/admin/games/${game.id}`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin-games"] }),
  });

  return (
    <Card>
      <div className="flex items-center justify-between">
        <div>
          <p className="font-medium">
            {game.name}{" "}
            <span className="text-xs text-gray-400">
              ({game.type_slug} · {game.prize_strategy})
            </span>
          </p>
          <p className="text-xs text-gray-500">{game.enabled ? "Enabled" : "Disabled"}</p>
        </div>
        <div className="flex gap-2">
          <GhostButton onClick={() => toggle.mutate()} disabled={toggle.isPending}>
            {game.enabled ? "Disable" : "Enable"}
          </GhostButton>
          <GhostButton onClick={() => setOpen((v) => !v)}>{open ? "Close" : "Prizes"}</GhostButton>
          <DangerButton
            onClick={() => {
              if (confirm(`Delete game "${game.name}"?`)) del.mutate();
            }}
            disabled={del.isPending}
          >
            Delete
          </DangerButton>
        </div>
      </div>
      {open && (
        <div className="mt-4 border-t border-gray-100 pt-4">
          <PrizesPanel gameId={game.id} strategy={game.prize_strategy} />
        </div>
      )}
    </Card>
  );
}

function PrizesPanel({ gameId, strategy }: { gameId: string; strategy: PrizeStrategy }) {
  const qc = useQueryClient();
  const prizes = useQuery({
    queryKey: ["admin-prizes", gameId],
    queryFn: async () => (await api.get<PrizeTier[]>(`/admin/games/${gameId}/prizes`)).data,
  });

  const del = useMutation({
    mutationFn: async (id: string) => api.delete(`/admin/prizes/${id}`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin-prizes", gameId] }),
  });

  return (
    <div className="space-y-3">
      <h3 className="text-sm font-semibold">Prize tiers ({strategy})</h3>
      {prizes.isLoading ? (
        <Spinner />
      ) : prizes.data && prizes.data.length > 0 ? (
        <ul className="space-y-1 text-sm">
          {prizes.data.map((p) => (
            <li key={p.id} className="flex items-center justify-between rounded bg-gray-50 px-2 py-1">
              <span>
                {p.label} — {p.value}
                {p.discount_type === "percent" ? "%" : ""} {p.discount_type}
                {strategy === "random"
                  ? ` · weight ${p.weight}`
                  : ` · score ${p.min_score ?? "–"}..${p.max_score ?? "–"}`}
                {p.stock_limit != null ? ` · stock ${p.issued_count}/${p.stock_limit}` : ""}
              </span>
              <button
                className="text-xs text-red-600 hover:underline"
                onClick={() => del.mutate(p.id)}
              >
                remove
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-gray-400">No prize tiers yet.</p>
      )}
      <AddPrize gameId={gameId} strategy={strategy} />
    </div>
  );
}

function AddPrize({ gameId, strategy }: { gameId: string; strategy: PrizeStrategy }) {
  const qc = useQueryClient();
  const [error, setError] = useState<string | null>(null);

  const mutation = useMutation({
    mutationFn: async (payload: Record<string, unknown>) =>
      (await api.post<PrizeTier>(`/admin/games/${gameId}/prizes`, payload)).data,
    onSuccess: () => {
      setError(null);
      qc.invalidateQueries({ queryKey: ["admin-prizes", gameId] });
    },
    onError: (e: unknown) => setError(errorMessage(e)),
  });

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const payload: Record<string, unknown> = {
      label: fd.get("label"),
      discount_type: fd.get("discount_type"),
      value: Number(fd.get("value")),
      stock_limit: fd.get("stock_limit") ? Number(fd.get("stock_limit")) : null,
    };
    if (strategy === "random") {
      payload.weight = Number(fd.get("weight") || 0);
    } else {
      payload.min_score = fd.get("min_score") ? Number(fd.get("min_score")) : null;
      payload.max_score = fd.get("max_score") ? Number(fd.get("max_score")) : null;
    }
    mutation.mutate(payload);
    e.currentTarget.reset();
  }

  return (
    <form onSubmit={onSubmit} className="grid grid-cols-2 gap-2 rounded-lg bg-gray-50 p-3 sm:grid-cols-3">
      <Field label="Label">
        <TextInput name="label" required placeholder="10% off" />
      </Field>
      <Field label="Discount type">
        <Select name="discount_type" defaultValue="percent">
          <option value="percent">percent</option>
          <option value="amount">amount</option>
          <option value="free_item">free_item</option>
        </Select>
      </Field>
      <Field label="Value">
        <TextInput name="value" type="number" step="0.01" min="0" defaultValue="10" required />
      </Field>
      {strategy === "random" ? (
        <Field label="Weight">
          <TextInput name="weight" type="number" min="0" defaultValue="1" />
        </Field>
      ) : (
        <>
          <Field label="Min score">
            <TextInput name="min_score" type="number" min="0" defaultValue="0" />
          </Field>
          <Field label="Max score">
            <TextInput name="max_score" type="number" min="0" defaultValue="100" />
          </Field>
        </>
      )}
      <Field label="Stock limit (optional)">
        <TextInput name="stock_limit" type="number" min="0" placeholder="∞" />
      </Field>
      <div className="col-span-full">
        <Button type="submit" disabled={mutation.isPending}>
          {mutation.isPending ? "Adding…" : "Add prize tier"}
        </Button>
        <ErrorText>{error}</ErrorText>
      </div>
    </form>
  );
}
