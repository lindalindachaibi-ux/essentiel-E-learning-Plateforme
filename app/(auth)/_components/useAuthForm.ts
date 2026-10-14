"use client";

import { useState, type FormEvent } from "react";
import type { AuthState } from "../../../lib/auth/actions";

// Envoie le formulaire à une server action : le navigateur ne parle plus jamais
// à Supabase Auth directement, tout passe par le serveur Next.js.
export function useAuthForm(action: (formData: FormData) => Promise<AuthState>) {
  const [state, setState] = useState<AuthState>({});
  const [pending, setPending] = useState(false);
  const [resetKey, setResetKey] = useState(0);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    const formData = new FormData(event.currentTarget);
    setPending(true);
    setState({});
    try {
      const result = await action(formData);
      setState(result ?? {});
    } catch {
      setState({ error: "Une erreur est survenue. Réessayez dans quelques instants." });
    } finally {
      setPending(false);
      setResetKey((key) => key + 1); // un jeton anti-robot ne sert qu'une fois
    }
  }

  return { state, pending, onSubmit, resetKey };
}
