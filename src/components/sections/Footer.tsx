import { siteConfig } from "@/config/site";

export function Footer() {
  const { socials, mlh, organizer, name } = siteConfig;

  // Empty values hide their link rather than rendering a dead one.
  const links = [
    { label: "Instagram", href: socials.instagram },
    { label: "Discord", href: socials.discord },
    { label: "LinkedIn", href: socials.linkedin },
    { label: "Email", href: socials.email ? `mailto:${socials.email}` : "" },
  ].filter((link) => link.href !== "");

  return (
    <footer className="mt-auto flex flex-col gap-4 border-t px-6 py-10 sm:px-10">
      <nav aria-label="Social links">
        <ul className="flex flex-wrap gap-6">
          {links.map((link) => (
            <li key={link.label}>
              <a
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm underline-offset-4 hover:underline"
              >
                {link.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      {/* The MLH badge and Code of Conduct link are required only if we are an
          MLH Member Event. The real trust badge replaces this text link. */}
      {mlh.isMemberEvent ? (
        <p className="text-sm text-muted-foreground">
          {mlh.label} —{" "}
          <a
            href={mlh.codeOfConductUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="underline-offset-4 hover:underline"
          >
            MLH Code of Conduct
          </a>
        </p>
      ) : null}

      <p className="text-sm text-muted-foreground">
        {name} is organized by {organizer.name} at the University of South
        Florida.
      </p>
    </footer>
  );
}
