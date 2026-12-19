import { AdminPageHeading } from "@/components/admin/admin-page-heading";
import { getAdminSettings } from "@/server/services/admin-settings";
import { saveSettingsAction } from "./actions";
import { getAdminIntegrationStatus } from "@/server/services/admin-integrations";

const socialNetworks = ["instagram", "facebook", "youtube", "linkedin", "x"] as const;

export default async function SettingsAdminPage({ searchParams }: { searchParams: Promise<{ saved?: string; error?: string }> }) {
  const [settings, query, integrations] = await Promise.all([getAdminSettings(), searchParams, getAdminIntegrationStatus()]);
  return <main className="collection-page"><AdminPageHeading breadcrumb="SYSTEM / SETTINGS" title="Website Settings" /><div className="collection-page-content">
    {query.saved ? <p className="collection-notice" role="status">Website settings saved.</p> : null}{query.error ? <p className="collection-error" role="alert">{query.error}</p> : null}
    <section className="settings-editor-card integration-status-card"><div><h2>Backend integrations</h2><p>Configuration indicators only; each service still needs an end-to-end verification.</p></div><div className="integration-status-list"><article><strong>Email · Resend</strong><span className={integrations.email.configured ? "integration-ready" : "integration-missing"}>{integrations.email.configured ? "Configured" : "Needs setup"}</span><p>{integrations.email.detail}</p></article><article><strong>Media storage · S3-compatible</strong><span className={integrations.storage.configured ? "integration-ready" : "integration-missing"}>{integrations.storage.configured ? "Configured" : "Needs setup"}</span><p>{integrations.storage.detail}</p></article></div></section>
    <section className="collection-banner"><div><p>TEDxAWKA / MANAGEMENT</p><h2>Website Settings</h2><span>Manage event identity, required TEDx copy, public links, SEO and administrator access.</span></div><button type="submit" form="website-settings-form">Save changes</button></section>
    <section className="settings-editor-card"><div><h2>Public website content</h2><p>Event identity, contact information and hero copy are managed in Events. These settings control footer copy, social links and search metadata.</p></div><form id="website-settings-form" action={saveSettingsAction}>
      <label className="collection-field"><span>Footer copy</span><textarea name="footerCopy" rows={3} defaultValue={settings.footerCopy} placeholder="Footer text shown on the public website" /></label>
      <div className="settings-social-grid"><h3>Social links</h3>{socialNetworks.map((network) => <label className="collection-field" key={network}><span>{network.toUpperCase()} URL</span><input name={`social_${network}`} type="url" defaultValue={settings.socialLinks[network] ?? ""} placeholder="https://" /></label>)}</div>
      <label className="collection-field"><span>SEO title</span><input name="seoTitle" defaultValue={settings.seoTitle} placeholder="TEDxAwka" /></label>
      <label className="collection-field"><span>SEO description</span><textarea name="seoDescription" rows={3} defaultValue={settings.seoDescription} placeholder="Short description for search results" /></label>
      <label className="collection-field"><span>TEDx programme description</span><textarea name="tedxProgrammeDescription" rows={4} defaultValue={settings.tedxProgrammeDescription} placeholder="Approved TEDx programme copy" /></label>
      <label className="collection-field"><span>Footer license statement</span><textarea name="footerLicenseStatement" rows={4} defaultValue={settings.footerLicenseStatement} placeholder="Use the exact wording approved for this TEDx event license" /></label>
      <label className="collection-field"><span>About page introduction</span><textarea name="aboutIntro" rows={3} defaultValue={settings.aboutIntro} placeholder="Introduction displayed on the About page" /></label>
      <label className="collection-field"><span>Vision</span><textarea name="vision" rows={3} defaultValue={settings.vision} /></label>
      <label className="collection-field"><span>Mission</span><textarea name="mission" rows={3} defaultValue={settings.mission} /></label>
      <label className="collection-field"><span>About page story</span><textarea name="aboutStory" rows={5} defaultValue={settings.aboutStory} /></label>
      <label className="collection-field"><span>About video URL (YouTube or Vimeo)</span><input name="aboutVideoUrl" type="url" defaultValue={settings.aboutVideoUrl} placeholder="https://www.youtube.com/watch?v=…" /></label>
      <label className="collection-field"><span>Contact page photo URL</span><input name="contactPhotoUrl" type="url" defaultValue={settings.contactPhotoUrl} placeholder="HTTPS image URL" /></label>
      <div className="settings-form-actions"><button type="submit">Save changes</button></div>
    </form></section>
    <footer className="collection-page-footer">TEDxAwka content management</footer>
  </div></main>;
}
