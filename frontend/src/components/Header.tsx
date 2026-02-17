import Link from "next/link";

const navItems = [
  { href: "/#next-meeting", label: "Najbliższe spotkanie" },
  { href: "/events", label: "Wydarzyło się" },
  { href: "/#about", label: "O nas" },
  { href: "/signuplist", label: "Zapisy" },
  { href: "/#contact", label: "Kontakt i dojazd" },
];

export function Header() {
  return (
    <header className="border-b border-white/10">
      <nav className="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-4 px-6 py-6">
        <Link
          href="/"
          className="font-serif text-2xl tracking-wide text-white hover:text-white/90"
        >
          Domowy Klub Filmowy im. Béli Tarra
        </Link>
        <ul className="flex flex-wrap gap-6">
          {navItems.map(({ href, label }) => (
            <li key={href}>
              <Link
                href={href}
                className="text-sm text-white/80 hover:text-white"
              >
                {label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
