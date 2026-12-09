import { logout } from "../../lib/auth/actions";

export default function LogoutButton() {
  return (
    <form action={logout}>
      <button
        type="submit"
        className="text-xs font-semibold uppercase tracking-[0.16em] text-olive-700 hover:text-gold-600"
      >
        Se déconnecter
      </button>
    </form>
  );
}
