import type { PublicEvent, PublicSession } from "./shared";
import { formatDate, formatTime } from "./shared";
import "./programme-section.css";

/* Replace with a real photo of a past TEDxAwka audience. */
const PROGRAMME_IMAGE = "/images/programme-audience.jpg";

export function ProgrammeSection({
  event,
  sessions,
}: {
  event: PublicEvent;
  sessions: PublicSession[];
}) {
  return (
    <section
      className="programme-section"
      id="programme"
      aria-labelledby="programme-title"
    >
      <div className="programme-intro">
        <figure className="programme-photo">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={PROGRAMME_IMAGE}
            alt="Audience members watching a talk at a TEDx event"
            loading="lazy"
          />
        </figure>
        <div className="programme-copy">
          <p className="programme-kicker">
            More than a stage. A meeting of minds.
          </p>
          <p className="programme-lede">
            Great ideas can emerge from anywhere, even here in Awka. Sometimes,
            they begin with a question, a conversation, or a perspective that
            challenges the way we see the world.
          </p>
          <a className="programme-button" href="#tickets">
            Join For Free
          </a>
        </div>
      </div>

      <div className="programme-schedule section-wrap">
        <div className="programme-schedule-head">
          <h2 id="programme-title">The programme</h2>
          {event ? (
            <p>
              {formatDate(event.date)}
              <br />
              {event.venue}
            </p>
          ) : null}
        </div>
        {sessions.length ? (
          <ol className="schedule-list">
            {sessions.map((session) => (
              <li className="schedule-row" key={session.id}>
                <time className="schedule-time" dateTime={session.startsAt}>
                  {formatTime(session.startsAt)}
                </time>
                <div className="schedule-session">
                  <h3>{session.title}</h3>
                  {session.description ? <p>{session.description}</p> : null}
                </div>
                <div className="schedule-speaker">
                  {session.speakerName ?? "Speaker to be announced"}
                </div>
                <span className="schedule-arrow" aria-hidden="true">
                  ↗
                </span>
              </li>
            ))}
          </ol>
        ) : (
          <p className="programme-empty">
            The programme will be announced soon.
          </p>
        )}
      </div>
    </section>
  );
}