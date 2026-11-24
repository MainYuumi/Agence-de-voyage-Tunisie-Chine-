"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { setBookingStatus } from "@/lib/actions/admin";

const OPTIONS = [
  { value: "PENDING", label: "En attente" },
  { value: "CONFIRMED", label: "Confirmée" },
  { value: "CANCELLED", label: "Annulée" },
];

export function BookingStatusSelect({ id, status, reference }: { id: string; status: string; reference: string }) {
  const router = useRouter();
  const [value, setValue] = useState(status);
  const [error, setError] = useState(false);
  const [pending, startTransition] = useTransition();
  return (
    <div>
      <label htmlFor={`status-${id}`} className="sr-only">
        Statut de {reference}
      </label>
      <select
        id={`status-${id}`}
        value={value}
        disabled={pending}
        className="field min-h-9 py-1 text-sm"
        onChange={(e) => {
          const next = e.target.value;
          const prev = value;
          setValue(next);
          startTransition(async () => {
            const res = await setBookingStatus({ id, status: next });
            if (!res.ok) {
              setValue(prev);
              setError(true);
            } else {
              setError(false);
              router.refresh();
            }
          });
        }}
      >
        {OPTIONS.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      {error ? <p className="field-error text-xs">Échec</p> : null}
    </div>
  );
}
