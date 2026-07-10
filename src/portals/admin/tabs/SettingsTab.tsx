import { useState } from "react";
import type { FormEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { Button, Card, ErrorText, Field, Spinner, TextInput } from "../../../components/ui";
import { api } from "../../../lib/api";
import { errorMessage } from "../../../lib/errors";
import type { Shop } from "../../../lib/types";

export default function SettingsTab() {
  const shop = useQuery({
    queryKey: ["admin-shop"],
    queryFn: async () => (await api.get<Shop>("/admin/shop")).data,
  });

  if (shop.isLoading) return <Spinner />;
  if (!shop.data) return <p className="text-sm text-gray-400">Could not load shop.</p>;
  return <SettingsForm shop={shop.data} />;
}

function SettingsForm({ shop }: { shop: Shop }) {
  const qc = useQueryClient();
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const branding = shop.branding as { logo_url?: string; primary_color?: string };

  const mutation = useMutation({
    mutationFn: async (payload: Record<string, unknown>) =>
      (await api.patch<Shop>("/admin/shop", payload)).data,
    onSuccess: () => {
      setError(null);
      setSaved(true);
      qc.invalidateQueries({ queryKey: ["admin-shop"] });
      qc.invalidateQueries({ queryKey: ["admin-qr"] });
    },
    onError: (e: unknown) => {
      setSaved(false);
      setError(errorMessage(e));
    },
  });

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    mutation.mutate({
      name: fd.get("name"),
      currency: fd.get("currency"),
      timezone: fd.get("timezone"),
      max_coupons_per_phone: Number(fd.get("max_coupons_per_phone")),
      coupon_window_hours: Number(fd.get("coupon_window_hours")),
      coupon_valid_days: Number(fd.get("coupon_valid_days")),
      branding: {
        logo_url: (fd.get("logo_url") as string) || undefined,
        primary_color: (fd.get("primary_color") as string) || undefined,
      },
    });
  }

  return (
    <Card>
      <form onSubmit={onSubmit} className="grid gap-3 sm:grid-cols-2">
        <Field label="Shop name">
          <TextInput name="name" defaultValue={shop.name} required />
        </Field>
        <Field label="Currency">
          <TextInput name="currency" defaultValue={shop.currency} />
        </Field>
        <Field label="Timezone">
          <TextInput name="timezone" defaultValue={shop.timezone} />
        </Field>
        <Field label="Logo URL (branding)">
          <TextInput name="logo_url" defaultValue={branding.logo_url ?? ""} placeholder="https://…/logo.png" />
        </Field>
        <Field label="Primary color (branding)">
          <TextInput name="primary_color" type="color" defaultValue={branding.primary_color ?? "#4f46e5"} />
        </Field>
        <div className="hidden sm:block" />
        <Field label="Max coupons per phone">
          <TextInput name="max_coupons_per_phone" type="number" min="1" defaultValue={shop.max_coupons_per_phone} />
        </Field>
        <Field label="Coupon window (hours)">
          <TextInput name="coupon_window_hours" type="number" min="1" defaultValue={shop.coupon_window_hours} />
        </Field>
        <Field label="Coupon valid (days)">
          <TextInput name="coupon_valid_days" type="number" min="1" defaultValue={shop.coupon_valid_days} />
        </Field>
        <div className="col-span-full flex items-center gap-3">
          <Button type="submit" disabled={mutation.isPending}>
            {mutation.isPending ? "Saving…" : "Save settings"}
          </Button>
          {saved && <span className="text-sm text-green-600">Saved.</span>}
          <ErrorText>{error}</ErrorText>
        </div>
      </form>
    </Card>
  );
}
