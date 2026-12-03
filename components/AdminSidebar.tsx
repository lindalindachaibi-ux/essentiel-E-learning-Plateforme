import Link from "next/link";

const navigation = [
  { href: "#apercu", label: "Vue d’ensemble", mark: "01" },
  { href: "#eleves", label: "Élèves inscrits", mark: "02" },
  { href: "#formations", label: "Formations", mark: "03" },
];

export default function AdminSidebar() {
  return (
    <aside className="h-fit border border-olive-200 bg-white/75 p-4 lg:sticky lg:top-8">
      <p className="px-3 pb-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-ink/45">
        Administration
      </p>
      <nav aria-label="Navigation du tableau de bord">
        <ul className="flex gap-2 overflow-x-auto lg:flex-col">
          {navigation.map((item) => (
            <li key={item.href} className="shrink-0">
              <Link
                href={item.href}
                className="flex items-center gap-3 px-3 py-3 text-xs font-semibold text-olive-800 transition-colors hover:bg-olive-50 hover:text-gold-700"
              >
                <span className="font-serif text-base font-semibold text-gold-600">{item.mark}</span>
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      <div className="mt-5 hidden border-t border-olive-100 px-3 pt-4 text-xs leading-5 text-ink/50 lg:block">
        Suivez les inscriptions, les parcours et les résultats des élèves.
      </div>
    </aside>
  );
}
