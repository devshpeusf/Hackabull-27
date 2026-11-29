import { siteConfig } from "@/config/site";

/**
 * <details> keeps the FAQ open-able with no JavaScript and keyboard-operable
 * by default. If this becomes an animated accordion, keep both properties.
 */
export function FAQ() {
  return (
    <section id="faq" className="flex flex-col gap-6 px-6 py-16 sm:px-10">
      <h2 className="font-display text-3xl font-bold sm:text-4xl">FAQ</h2>

      <ul className="flex max-w-2xl flex-col gap-3">
        {siteConfig.faq.map((item) => (
          <li key={item.question}>
            <details className="rounded-lg border p-4">
              <summary className="cursor-pointer font-medium">
                {item.question}
              </summary>
              <p className="pt-2 text-sm text-muted-foreground">{item.answer}</p>
            </details>
          </li>
        ))}
      </ul>
    </section>
  );
}
