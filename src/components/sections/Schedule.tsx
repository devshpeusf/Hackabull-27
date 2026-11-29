import { siteConfig } from "@/config/site";

/**
 * Static list for now. Event-day mode (current block highlighted in
 * America/New_York, "happening now" banner) is a separate client component —
 * see CLAUDE.md → Event-day mode. Times below are local to
 * siteConfig.date.timeZone.
 */
export function Schedule() {
  return (
    <section id="schedule" className="flex flex-col gap-6 px-6 py-16 sm:px-10">
      <h2 className="font-display text-3xl font-bold sm:text-4xl">Schedule</h2>

      <div className="flex flex-col gap-8">
        {siteConfig.schedule.map((day) => (
          <div key={day.date} className="flex flex-col gap-3">
            <h3 className="font-display text-xl font-semibold">
              {day.label}
              <span className="ml-2 text-sm font-normal text-muted-foreground">
                {day.date}
              </span>
            </h3>

            <ul className="flex flex-col gap-3">
              {day.items.map((item) => (
                <li key={`${day.date}-${item.time}-${item.title}`} className="flex gap-4">
                  <span className="w-16 shrink-0 font-mono text-sm text-muted-foreground">
                    {item.time}
                  </span>
                  <span className="flex flex-col">
                    <span className="font-medium">{item.title}</span>
                    {item.location ? (
                      <span className="text-sm text-muted-foreground">
                        {item.location}
                      </span>
                    ) : null}
                    {item.detail ? (
                      <span className="text-sm text-muted-foreground">
                        {item.detail}
                      </span>
                    ) : null}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
