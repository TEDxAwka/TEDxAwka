import type { PublicTeamMember } from "./shared";
import Image from "next/image";
import "./team-section.css";

export function TeamSection({ members }: { members: PublicTeamMember[] }) {
  if (!members.length) return null;
  const groups = [...new Set(members.map((member) => member.groupName))];
  return <section className="team-section" id="team" aria-labelledby="team-title">
    <div className="team-section-heading"><p>THE PEOPLE BEHIND THE EVENT</p><h2 id="team-title">Meet the team</h2><span>A community working together to bring TEDxAwka to life.</span></div>
    {groups.map((group) => <div className="team-group" key={group}><h3>{group}</h3><div className="team-grid">{members.filter((member) => member.groupName === group).map((member) => <article className="team-card" key={member.id}>
      {member.photoUrl ? <Image src={member.photoUrl} alt={member.name} width={720} height={600} unoptimized /> : <div className="team-avatar" aria-hidden="true">{member.name.split(/\s+/).map((part) => part[0]).slice(0, 2).join("").toUpperCase()}</div>}
      <div><h4>{member.name}</h4><p>{member.roleTitle}</p>{member.bio ? <span>{member.bio}</span> : null}{member.linkedinUrl ? <a className="team-social-link" href={member.linkedinUrl} target="_blank" rel="noreferrer" aria-label={`${member.name} on LinkedIn`}>in</a> : null}</div>
    </article>)}</div></div>)}
  </section>;
}
