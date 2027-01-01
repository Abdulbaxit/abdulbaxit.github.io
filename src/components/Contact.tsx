import { Icon } from "./Sprite";
import { LetsTalk } from "./LetsTalk";
import { LocalTime } from "./LocalTime";
import { profile } from "@/content/profile";

export function Contact() {
  return (
    <section id="contact" className="mt-12 text-center md:mt-32">
      <LetsTalk />
      <div className="m-auto max-w-xs">
        <h3 data-decode className="text-lg font-bold text-strong">
          Keep in touch
        </h3>
        <p className="mt-8 text-sm text-muted">{profile.location}</p>
        <p className="mt-4 text-xl font-medium">
          <a
            href={`mailto:${profile.email}`}
            className="underline-offset-4 hover:underline"
          >
            {profile.email}
          </a>
        </p>
        <LocalTime
          timeZone={profile.timeZone}
          place={profile.location.split(",")[0]}
          note={profile.replyNote}
        />
        <div className="mt-12 flex justify-center gap-5">
          {profile.socials
            .filter((s) => s.kind !== "email")
            .map((s) => (
              <a
                key={s.kind}
                href={s.href}
                aria-label={s.label}
                target="_blank"
                rel="noopener noreferrer"
                className="transition-colors hover:text-prime"
              >
                <Icon id={s.kind} className="text-2xl" />
              </a>
            ))}
        </div>
      </div>
    </section>
  );
}
