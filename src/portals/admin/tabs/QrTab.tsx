import { useQuery } from "@tanstack/react-query";

import { Card, Spinner } from "../../../components/ui";
import { api } from "../../../lib/api";

interface QrResponse {
  url: string;
  svg: string;
}

export default function QrTab() {
  const qr = useQuery({
    queryKey: ["admin-qr"],
    queryFn: async () => (await api.get<QrResponse>("/admin/qr")).data,
  });

  if (qr.isLoading) return <Spinner />;
  if (!qr.data) return <p className="text-sm text-gray-400">Could not load QR.</p>;

  return (
    <Card>
      <h3 className="mb-2 text-sm font-semibold">Customer QR code</h3>
      <p className="mb-4 text-sm text-gray-500">
        Print this and place it in the queue. It opens:{" "}
        <a className="text-indigo-600 underline" href={qr.data.url} target="_blank" rel="noreferrer">
          {qr.data.url}
        </a>
      </p>
      <div
        className="mx-auto w-64"
        // The SVG comes from our own backend (segno), not user input.
        dangerouslySetInnerHTML={{ __html: qr.data.svg }}
      />
    </Card>
  );
}
