"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { setUserRole } from "@/lib/actions/admin";

export function RoleSelect({ id, role, name, disabled }: { id: string; role: string; name: string; disabled?: boolean }) {
  const router = useRouter();
  const [value, setValue] = useState(role);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  return (
    <div>
      <label htmlFor={`role-${id}`} className="sr-only">
        Rôle de {name}
      </label>
      <select
        id={`role-${id}`}
        className="field min-h-9 py-1 text-sm"
        value={value}
        disabled={pending || disabled}
        onChange={(e) => {
          const next = e.target.value;
          const prev = value;
          setValue(next);
          startTransition(async () => {
            const res = await setUserRole({ id, role: next });
            if (!res.ok) {
              setValue(prev);
              setError(res.error);
            } else {
              setError(null);
              router.refresh();
            }
          });
        }}
      >
        <option value="CLIENT">Client</option>
        <option value="ADMIN">Administrateur</option>
      </select>
      {error ? <p className="field-error text-xs">{error}</p> : null}
    </div>
  );
}
