"use client";

import { useEffect, useState } from "react";
import { useVisitor } from "@/components/layout/VisitorProvider";
import { getProfilePrefill, type ProfilePrefill } from "@/lib/actions/prefill";

/** Contact details of the signed-in visitor (null for others), fetched once the session is known. */
export function useProfilePrefill(): ProfilePrefill | null {
  const visitor = useVisitor();
  const id = visitor?.id;
  const [profile, setProfile] = useState<ProfilePrefill | null>(null);
  useEffect(() => {
    if (!id) {
      setProfile(null);
      return;
    }
    let live = true;
    getProfilePrefill().then((p) => live && setProfile(p));
    return () => {
      live = false;
    };
  }, [id]);
  return profile;
}
