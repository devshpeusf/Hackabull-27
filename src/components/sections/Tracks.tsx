import { siteConfig } from "@/config/site";

export function Tracks() {
  return (
    <section id="tracks" className="flex flex-col gap-6 px-6 py-16 sm:px-10">
      <h2 className="font-display text-3xl font-bold sm:text-4xl">Tracks</h2>

      <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {siteConfig.tracks.map((track) => (
          <li key={track.num} className="flex flex-col gap-2 rounded-lg border p-5">
            <p className="text-xs tracking-widest text-muted-foreground uppercase">
              {track.num}
            </p>
            <h3 className="font-display text-xl font-semibold">{track.name}</h3>
            <p className="text-sm text-muted-foreground">{track.blurb}</p>
            {track.prize ? (
              <p className="text-sm font-medium">{track.prize}</p>
            ) : null}
          </li>
        ))}
      </ul>
    </section>
  );
}
