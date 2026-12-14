import { Eyebrow } from "@/components/ui/brand";
import { Reveal } from "@/components/ui/Reveal";
import { Section } from "@/components/ui/Section";
import { mission, values } from "@/content/site";

/** Splits the mission line so its closing phrase gets the brand's italic accent. */
function splitMission(line: string) {
  const i = line.lastIndexOf(", ");
  if (i === -1) return { lead: line, accent: "" };
  return { lead: line.slice(0, i + 1), accent: line.slice(i + 2) };
}

/** V3 home, section 4: the mission line and the three values, centred and calm. */
export function HomeWhy() {
  const { lead, accent } = splitMission(mission);

  return (
    <Section tone="white" labelledBy="home-why-title">
      <Reveal className="mx-auto max-w-5xl text-center">
        <Eyebrow className="mb-6">Why Gatherly</Eyebrow>
        <h2
          id="home-why-title"
          className="display text-[clamp(32px,3.9vw,56px)] text-ink [&_em]:font-semibold [&_em]:italic [&_em]:text-red"
        >
          {lead} {accent && <em>{accent}</em>}
        </h2>
      </Reveal>

      <ol className="mx-auto mt-12 grid max-w-5xl gap-10 md:mt-16 md:grid-cols-3 md:gap-0 md:divide-x md:divide-line">
        {values.map((value, i) => (
          <li key={value.number}>
            <Reveal delay={i * 90} className="text-center md:px-5 lg:px-10">
              <p className="font-display text-sm font-extrabold text-red">{value.number}</p>
              <h3 className="mt-3 font-display text-[24px] font-bold leading-tight tracking-tight text-ink">
                {value.title}
              </h3>
              <p className="mx-auto mt-3 max-w-xs text-[17px] leading-relaxed text-muted">{value.body}</p>
            </Reveal>
          </li>
        ))}
      </ol>
    </Section>
  );
}
