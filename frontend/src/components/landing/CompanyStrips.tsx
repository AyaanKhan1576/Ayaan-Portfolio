/**
 * Module: CompanyStrips.tsx
 * Description: Two rolling strips on the landing page: the employers Ayaan built for, with
 * his role at each, and the client projects he delivered through them. A note under the
 * client row names the employers, so the logos do not read as direct engagements. Logos keep their
 * brand colours: employer marks sit on white badges (several are dark navy), client
 * wordmarks sit on the dark band, with near-black lettering lightened.
 */
import { clients, employers } from "../../data/affiliations";
import { Marquee } from "../ui/Marquee";

export function CompanyStrips() {
  return (
    <section aria-label="Companies" className="pf-proof">
      <p className="pf-proof-label">Built for</p>
      <Marquee durationS={44} gapPx={14} label="Built for">
        {employers.map((employer) => (
          <li className="pf-proof-employer" key={employer.name}>
            <span className="pf-proof-badge">
              <img alt="" decoding="async" loading="lazy" src={employer.logo} />
            </span>
            <span className="pf-proof-employer-text">
              <b>{employer.name}</b>
              <small>{employer.role}</small>
            </span>
          </li>
        ))}
      </Marquee>

      <p className="pf-proof-label pf-proof-label-gap">Client projects</p>
      <Marquee durationS={38} gapPx={12} label="Client projects" reverse>
        {clients.map((client) => (
          <li className={`pf-proof-client ${client.darkInk ? "has-dark-ink" : ""}`} key={client.name}>
            {client.kind === "wordmark" ? (
              <img alt={client.name} decoding="async" loading="lazy" src={client.logo} />
            ) : (
              <>
                <img alt="" decoding="async" loading="lazy" src={client.logo} />
                <span>{client.name}</span>
              </>
            )}
          </li>
        ))}
      </Marquee>
      <p className="pf-proof-note">Delivered through KSP and Kodifly</p>
    </section>
  );
}
