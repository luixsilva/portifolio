import Image from "next/image";

import { experience, journey, skills } from "@/data/portfolio";

export function ExperienceDetails() {
  return (
    <article className="grid content-start gap-4">
      <h3 className="text-[28px]">{experience.company}</h3>
      <p className="text-xl leading-snug">
        {experience.role}, de {experience.start} a {experience.end}.
      </p>
      <p>{experience.description}</p>
      <ul className="bullets">
        {experience.highlights.map((highlight) => (
          <li key={highlight}>{highlight}</li>
        ))}
      </ul>
      <p className="text-soft">{experience.stack.join(", ")}</p>
    </article>
  );
}

export function JourneyDetails() {
  return (
    <article className="grid content-start gap-6">
      <h3 className="text-[28px]">De 2018 até aqui</h3>
      <dl className="grid gap-5">
        {journey.map(({ years, title, place }) => (
          <div key={years}>
            <dt className="italic text-soft">{years}</dt>
            <dd className="text-[19px] font-semibold">{title}</dd>
            <dd>{place}</dd>
          </div>
        ))}
      </dl>
      <Image
        src="/images/luiz.jpg"
        alt="Luiz Silva, de terno e gravata-borboleta, ao ar livre"
        width={844}
        height={843}
        sizes="320px"
        className="w-full max-w-80 rounded-[28px]"
      />
    </article>
  );
}

export function SkillsList() {
  return (
    <dl className="grid gap-x-16 gap-y-7 sm:grid-cols-2">
      {skills.map(({ category, items }) => (
        <div key={category}>
          <dt className="land text-xl">{category}</dt>
          <dd>{items.join(", ")}</dd>
        </div>
      ))}
    </dl>
  );
}
