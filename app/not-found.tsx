import Link from 'next/link';

import { DOCS, DOCS_ORIGIN, DOWNLOADS, FORUM } from '../src/site';

// opendataensemble.org used to host the documentation site. GitHub Pages
// serves this page for any missing path, so send old documentation links
// (/docs/..., /downloads/..., /councils/..., /img/...) to the same path on
// the docs subdomain before the 404 is shown.
const legacyDocsRedirect = `(function () {
  var path = window.location.pathname;
  if (/^\\/(docs|downloads|councils|img|diagrams)(\\/|$)/.test(path)) {
    window.location.replace(
      ${JSON.stringify(DOCS_ORIGIN)} + path + window.location.search + window.location.hash,
    );
  }
})();`;

export default function NotFound() {
  return (
    <section className="container section-space page-section">
      <script dangerouslySetInnerHTML={{ __html: legacyDocsRedirect }} />
      <span className="eyebrow">
        <span className="status-dot" /> 404
      </span>

      <h1 className="page-title">This page is not here.</h1>

      <p className="page-text">It may have moved, or the link is wrong.</p>

      <nav className="recovery-links" aria-label="Recovery links">
        <Link className="button button-dark page-section-link" href="/">
          Back to the home page
        </Link>{' '}
        <a
          className="inline-link page-section-link"
          href={DOCS}
          target="_blank"
          rel="noreferrer"
        >
          Documentation
        </a>{' '}
        <a
          className="inline-link page-section-link"
          href={DOWNLOADS}
          target="_blank"
          rel="noreferrer"
        >
          Downloads
        </a>{' '}
        <Link className="inline-link page-section-link" href="/community">
          Community
        </Link>{' '}
        <a
          className="inline-link page-section-link"
          href={FORUM}
          target="_blank"
          rel="noreferrer"
        >
          Forum
        </a>{' '}
        <Link className="inline-link page-section-link" href="/contact">
          Contact
        </Link>
      </nav>
    </section>
  );
}
