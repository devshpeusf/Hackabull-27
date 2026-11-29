import { siteConfig } from "@/config/site";

/** Photos live in /public/team (WebP/AVIF, max 640px wide). */
export function Team() {
  const { team } = siteConfig;

  return (
    <section id="team" className="flex flex-col gap-6 px-6 py-16 sm:px-10">
      <h2 className="font-display text-3xl font-bold sm:text-4xl">The team</h2>

      {team.length === 0 ? (
        <p className="text-muted-foreground">
          PLACEHOLDER — add members to `siteConfig.team` in src/config/site.ts.
        </p>
      ) : (
        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {team.map((member) => (
            <li key={member.name} className="flex flex-col gap-1">
              <h3 className="font-medium">{member.name}</h3>
              {member.role ? (
                <p className="text-sm text-muted-foreground">{member.role}</p>
              ) : null}
              <p className="text-xs tracking-widest text-muted-foreground uppercase">
                {member.team}
              </p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
