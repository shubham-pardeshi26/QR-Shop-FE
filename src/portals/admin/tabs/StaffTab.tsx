import { useState } from "react";
import type { FormEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import {
  Button,
  Card,
  ErrorText,
  Field,
  GhostButton,
  Spinner,
  TextInput,
} from "../../../components/ui";
import { api } from "../../../lib/api";
import { errorMessage } from "../../../lib/errors";
import type { Profile } from "../../../lib/types";

export default function StaffTab() {
  const staff = useQuery({
    queryKey: ["admin-staff"],
    queryFn: async () => (await api.get<Profile[]>("/admin/staff")).data,
  });

  return (
    <div className="space-y-4">
      <AddStaff />
      {staff.isLoading ? (
        <Spinner />
      ) : (
        <Card>
          <ul className="divide-y divide-gray-100 text-sm">
            {staff.data?.map((s) => (
              <StaffItem key={s.id} member={s} />
            ))}
          </ul>
        </Card>
      )}
    </div>
  );
}

function StaffItem({ member }: { member: Profile }) {
  const qc = useQueryClient();
  const isStaff = member.role === "staff";
  const disabled = member.status !== "active";

  const toggle = useMutation({
    mutationFn: async () =>
      api.patch(`/admin/staff/${member.id}`, { status: disabled ? "active" : "disabled" }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin-staff"] }),
  });

  return (
    <li className="flex items-center justify-between py-2">
      <span>
        {member.name}{" "}
        <span className="text-gray-400">
          · {member.email} · {member.role} · {member.status}
        </span>
      </span>
      {isStaff && (
        <GhostButton onClick={() => toggle.mutate()} disabled={toggle.isPending}>
          {disabled ? "Enable" : "Disable"}
        </GhostButton>
      )}
    </li>
  );
}

function AddStaff() {
  const qc = useQueryClient();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState<string | null>(null);

  const mutation = useMutation({
    mutationFn: async () => (await api.post<Profile>("/admin/staff", form)).data,
    onSuccess: () => {
      setForm({ name: "", email: "", password: "" });
      setError(null);
      qc.invalidateQueries({ queryKey: ["admin-staff"] });
    },
    onError: (e: unknown) => setError(errorMessage(e)),
  });

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    mutation.mutate();
  }

  return (
    <Card>
      <h3 className="mb-2 text-sm font-semibold">Add staff member</h3>
      <form onSubmit={onSubmit} className="grid gap-2 sm:grid-cols-4 sm:items-end">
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
          {mutation.isPending ? "Adding…" : "Add"}
        </Button>
      </form>
      <ErrorText>{error}</ErrorText>
    </Card>
  );
}
