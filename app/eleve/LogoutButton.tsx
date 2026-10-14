"use client";

import { useState } from "react";
import { logout } from "../../lib/auth/actions";

export default function LogoutButton() {
  const [loading, setLoading] = useState(false);

  async function handleLogout() {
    setLoading(true);
    await logout(); // déconnexion côté serveur, puis redirection vers /login
  }

  return (
    <button
      type="button"
      onClick={handleLogout}
      disabled={loading}
      className="text-xs font-semibold uppercase tracking-[0.16em] text-olive-700 hover:text-gold-600 disabled:opacity-50"
    >
      {loading ? "Déconnexion..." : "Se déconnecter"}
    </button>
  );
}
