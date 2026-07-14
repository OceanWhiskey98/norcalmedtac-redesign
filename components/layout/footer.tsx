import Link from "next/link";

const trainingLinks = [
  { label: "Upcoming Classes", href: "/classes" },
  { label: "Training Calendar", href: "/calendar" },
  { label: "Group Training", href: "/group-training" },
  { label: "Merch", href: "/merch" },
];

const organizationLinks = [
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
  { label: "Student Account", href: "/account" },
  { label: "Staff Access", href: "/admin/sign-in" },
];

export function Footer() {
  return (
    <footer className="border-t border-white/10 bg-[#111314] text-off-white">
      <div className="mx-auto grid w-full max-w-7xl gap-10 px-5 py-14 sm:px-6 md:grid-cols-2 lg:grid-cols-[1.3fr_0.7fr_0.7fr] lg:px-8">
        <div className="max-w-lg">
          <p className="font-display text-xl font-bold uppercase tracking-[0.1em]">NorCal MedTac</p>
          <p className="mt-3 text-sm font-semibold uppercase tracking-[0.12em] text-muted-gold">
            Prepared to respond. Trained to save.
          </p>
          <p className="mt-5 max-w-md text-sm leading-6 text-off-white/62">
            Professional medical, defensive, firearms-related, workplace, and
            group training in Northern California.
          </p>
        </div>
        <nav aria-label="Training links">
          <p className="mb-4 text-xs font-bold uppercase tracking-[0.14em] text-off-white/58">Training</p>
          <ul className="space-y-3 text-sm text-off-white/72">
            {trainingLinks.map((item) => (
              <li key={item.href}>
                <Link className="transition-colors hover:text-off-white" href={item.href}>
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <nav aria-label="Organization links">
          <p className="mb-4 text-xs font-bold uppercase tracking-[0.14em] text-off-white/58">Organization</p>
          <ul className="space-y-3 text-sm text-off-white/72">
            {organizationLinks.map((item) => (
              <li key={item.href}>
                <Link className="transition-colors hover:text-off-white" href={item.href}>
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
      <div className="border-t border-white/8">
        <div className="mx-auto flex w-full max-w-7xl flex-col gap-2 px-5 py-5 text-xs text-off-white/58 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8">
          <p>© {new Date().getFullYear()} NorCal MedTac.</p>
          <p>Training registrations are separate from merchandise purchases.</p>
        </div>
      </div>
    </footer>
  );
}
