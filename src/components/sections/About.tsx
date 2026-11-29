import { siteConfig } from "@/config/site";

export function About() {
  return (
    <section id="about" className="flex flex-col gap-4 px-6 py-16 sm:px-10">
      <h2 className="font-display text-3xl font-bold sm:text-4xl">
        What is {siteConfig.name}?
      </h2>
      <p className="max-w-2xl text-muted-foreground">{siteConfig.description}</p>
    </section>
  );
}
