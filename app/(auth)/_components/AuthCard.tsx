import type { ReactNode } from "react";

export const inputClass =
  "w-full rounded-md border border-olive-200 px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-gold-500";
export const primaryButtonClass =
  "w-full bg-olive-600 hover:bg-olive-700 text-white rounded-md py-2 text-sm font-medium transition-colors disabled:opacity-50";

export function AuthCard({ title, subtitle, children }: { title: string; subtitle: string; children: ReactNode }) {
  return (
    <main className="min-h-screen flex items-center justify-center bg-beige-100 px-4 py-10">
      <div className="w-full max-w-sm bg-white/80 rounded-card border border-gold-500/30 p-8 shadow-sm">
        <h1 className="font-serif text-3xl text-olive-700 mb-1 text-center">{title}</h1>
        <p className="text-sm text-ink/60 text-center mb-6">{subtitle}</p>
        {children}
      </div>
    </main>
  );
}

export function FormMessage({ error, success }: { error?: string; success?: string }) {
  if (error) {
    return (
      <p role="alert" className="text-sm text-red-600">
        {error}
      </p>
    );
  }
  if (success) {
    return (
      <p role="status" className="text-sm text-olive-700">
        {success}
      </p>
    );
  }
  return null;
}
