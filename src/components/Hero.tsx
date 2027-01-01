import { ContactDisc } from "./ContactDisc";
import { HeroFly } from "./HeroFly";
import { HeroName } from "./HeroName";
import { Intro } from "./Intro";
import { Medallion } from "./Medallion";
import { profile } from "@/content/profile";

export function Hero() {
  return (
    <header id="home" className="hero mt-8 md:mt-12">
      <div className="hero__copy">
        <div className="text-center md:text-left">
          <div
            className="callout pop"
            style={{ "--d": "0.15s" } as React.CSSProperties}
          >
            It&rsquo;s me
          </div>

          <HeroName name={profile.name} lines={profile.nameLines} />
        </div>

        {profile.availability && (
          <p
            className="rise hero__status"
            style={{ "--d": "0.7s" } as React.CSSProperties}
          >
            <span className="hero__pulse" aria-hidden="true" />
            {profile.availability}
          </p>
        )}

        <p
          className="rise hero__role"
          style={{ "--d": "0.75s" } as React.CSSProperties}
        >
          {profile.role}
          <span className="hero__dot" aria-hidden="true">
            ·
          </span>
          <span className="hero__location">{profile.location}</span>
        </p>

        <p
          className="rise hero__tagline"
          style={{ "--d": "0.9s" } as React.CSSProperties}
        >
          {profile.tagline}
        </p>

        {profile.heroStack.length > 0 && (
          <ul
            className="rise hero__stack"
            style={{ "--d": "1s" } as React.CSSProperties}
            aria-label="Core stack"
          >
            {profile.heroStack.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        )}

        <div
          className="rise hero__cta"
          style={{ "--d": "1.1s" } as React.CSSProperties}
        >
          <ContactDisc />
        </div>
      </div>

      <div className="hero__figure">
        <Medallion />
      </div>

      <HeroFly />
      <Intro />
    </header>
  );
}
