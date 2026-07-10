import { useState } from "react";
import type { FormEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { LoginGate } from "../../components/LoginGate";
import {
  Button,
  Card,
  DangerButton,
  ErrorText,
  Field,
  GhostButton,
  Spinner,
  TextInput,
} from "../../components/ui";
import { api } from "../../lib/api";
import { useAuth } from "../../lib/auth";
import { errorMessage } from "../../lib/errors";
import type { Profile, Shop } from "../../lib/types";

export default function PlatformHome() {
  return (
    <LoginGate role="super_admin" title="Platform Admin">
      <PlatformDashboard />
    </LoginGate>
  );
}

interface Stats {
  shops: number;
  customers: number;
  coupons: number;
}

function PlatformDashboard() {
  const { profile, signOut } = useAuth();
  const stats = useQuery({
    queryKey: ["platform-stats"],
    queryFn: async () => (await api.get<Stats>("/platform/stats")).data,
  });
  const shops = useQuery({
    queryKey: ["shops"],
    queryFn: async () => (await api.get<Shop[]>("/platform/shops")).data,
  });

  return (
    <div className="mx-auto max-w-4xl space-y-6 p-6">
      <header className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Platform Admin</h1>
        <div className="flex items-center gap-3 text-sm text-gray-500">
          <span>{profile?.email}</span>
          <GhostButton onClick={() => signOut()}>Sign out</GhostButton>
        </div>
      </header>

      {stats.data && (
        <div className="grid grid-cols-3 gap-4">
          <Stat label="Shops" value={stats.data.shops} />
          <Stat label="Customers" value={stats.data.customers} />
          <Stat label="Coupons" value={stats.data.coupons} />
        </div>
      )}

      <CreateShop />

      <section className="space-y-3">
        <h2 className="text-lg font-semibold">Shops</h2>
        {shops.isLoading ? (
          <Spinner />
        ) : shops.data && shops.data.length > 0 ? (
          shops.data.map((shop) => <ShopRow key={shop.id} shop={shop} />)
        ) : (
          <p className="text-sm text-gray-400">No shops yet — create one above.</p>
        )}
      </section>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <Card>
      <p className="text-2xl font-bold">{value}</p>
      <p className="text-xs uppercase tracking-wide text-gray-500">{label}</p>
    </Card>
  );
}

function CreateShop() {
  const qc = useQueryClient();
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const mutation = useMutation({
    mutationFn: async () => (await api.post<Shop>("/platform/shops", { name })).data,
    onSuccess: () => {
      setName("");
      setError(null);
      qc.invalidateQueries({ queryKey: ["shops"] });
      qc.invalidateQueries({ queryKey: ["platform-stats"] });
    },
    onError: (e: unknown) => setError(errorMessage(e)),
  });

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (name.trim()) mutation.mutate();
  }

  return (
    <Card>
      <form onSubmit={onSubmit} className="flex items-end gap-3">
        <div className="flex-1">
          <Field label="New shop name">
            <TextInput value={name} onChange={(e) => setName(e.target.value)} placeholder="Bob's Cafe" />
          </Field>
        </div>
        <Button type="submit" disabled={mutation.isPending}>
          {mutation.isPending ? "Creating…" : "Create shop"}
        </Button>
      </form>
      <ErrorText>{error}</ErrorText>
    </Card>
  );
}

function ShopRow({ shop }: { shop: Shop }) {
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);

  const del = useMutation({
    mutationFn: async () => api.delete(`/platform/shops/${shop.id}`),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["shops"] });
      qc.invalidateQueries({ queryKey: ["platform-stats"] });
    },
  });

  return (
    <Card>
      <div className="flex items-center justify-between">
        <div>
          <p className="font-medium">{shop.name}</p>
          <p className="text-xs text-gray-500">
            /s/{shop.slug} · {shop.currency} · {shop.status}
          </p>
        </div>
        <div className="flex gap-2">
          <GhostButton onClick={() => setOpen((v) => !v)}>{open ? "Close" : "Manage"}</GhostButton>
          <DangerButton
            onClick={() => {
              if (confirm(`Delete "${shop.name}"? This removes all its data.`)) del.mutate();
            }}
            disabled={del.isPending}
          >
            Delete
          </DangerButton>
        </div>
      </div>
      {open && (
        <div className="mt-4 grid gap-4 border-t border-gray-100 pt-4 sm:grid-cols-2">
          <CreateShopAdmin shopId={shop.id} />
          <ShopUsers shopId={shop.id} />
        </div>
      )}
    </Card>
  );
}

function CreateShopAdmin({ shopId }: { shopId: string }) {
  const qc = useQueryClient();
  const [form, setForm] = useState({ email: "", password: "", name: "" });
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  const mutation = useMutation({
    mutationFn: async () =>
      (await api.post<Profile>(`/platform/shops/${shopId}/admins`, form)).data,
    onSuccess: () => {
      setForm({ email: "", password: "", name: "" });
      setError(null);
      setDone(true);
      qc.invalidateQueries({ queryKey: ["shop-users", shopId] });
    },
    onError: (e: unknown) => {
      setDone(false);
      setError(errorMessage(e));
    },
  });

  return (
    <div className="space-y-2">
      <h3 className="text-sm font-semibold">Add shop admin</h3>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          mutation.mutate();
        }}
        className="space-y-2"
      >
        <Field label="Name">
          <TextInput value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
        </Field>
        <Field label="Email">
          <TextInput
            type="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            required
          />
        </Field>
        <Field label="Password (min 8)">
          <TextInput
            type="password"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            minLength={8}
            required
          />
        </Field>
        <Button type="submit" disabled={mutation.isPending}>
          {mutation.isPending ? "Adding…" : "Add admin"}
        </Button>
        {done && <p className="text-sm text-green-600">Shop admin created.</p>}
        <ErrorText>{error}</ErrorText>
      </form>
    </div>
  );
}

function ShopUsers({ shopId }: { shopId: string }) {
  const users = useQuery({
    queryKey: ["shop-users", shopId],
    queryFn: async () => (await api.get<Profile[]>(`/platform/shops/${shopId}/users`)).data,
  });

  return (
    <div className="space-y-2">
      <h3 className="text-sm font-semibold">Users</h3>
      {users.isLoading ? (
        <Spinner />
      ) : users.data && users.data.length > 0 ? (
        <ul className="space-y-1 text-sm">
          {users.data.map((u) => (
            <li key={u.id} className="flex justify-between">
              <span>{u.email ?? u.name}</span>
              <span className="text-gray-400">{u.role}</span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-gray-400">No users yet.</p>
      )}
    </div>
  );
}
