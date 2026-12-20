import Sheet from './Sheet.jsx';
import NeedsInternet from './NeedsInternet.jsx';
import { BIBLE } from '../content/copy.js';
import { TRANSLATION_IDS, NOTICES, CREDIT_LINKS, ESV_LINK } from '../content/translations.js';
import { SIZE, u, DIVIDER, TEXT, TEXT_MUTED, ACCENT } from '../ui/tokens.js';

/* ═══════════════════ BIBLE CREDITS SHEET ═══════════════════ */
/* The one place the translation notices appear (BIB-03, D-07 as amended by D-21, D-22 and D-23). A Sheet named "credits":
   three sections in picker order (BSB, KJV, NET), each a heading, the verbatim notice from translations.js and its link
   rows, then the ESV link-out as the closing line. The ESV line is not a notice section (no heading, no accent, no
   data-credits-section): no ESV words are quoted, so none is owed, and the line says so and points to the publisher.
   Every text here is bundled, so the panel reads the same with no network; each link row carries the offline label
   (NeedsInternet) while the browser reports no connection.
   from is 'setup' or 'settings' and names the opener: focus returns to `${from}-credits-link` when the sheet closes.
   Opened from Settings, this sheet is a second modal dialog above the Settings one, so Escape, the scrim and Close shut
   only this one. online, variant, onClose and extra (the dialog Sound button) come from the caller.
   A component, because it is a Sheet; the setup and play screens place it as an element and the hook harness never walks it. */
const LABEL = { fontSize: SIZE.label, fontWeight: 400, lineHeight: 1.4, margin: 0, overflowWrap: 'break-word' };
const HEADING = { ...LABEL, fontWeight: 700, textTransform: 'uppercase', letterSpacing: u(2), color: ACCENT };
const LINK_ROW = { display: 'flex', flexWrap: 'wrap', alignItems: 'center', minHeight: u(44), boxSizing: 'border-box', overflowWrap: 'break-word' };
const LINK = { display: 'inline-flex', alignItems: 'center', minHeight: u(44), color: TEXT, fontSize: SIZE.label, lineHeight: 1.4, textDecoration: 'underline', overflowWrap: 'break-word' };

function Rule() {
  return <div aria-hidden="true" style={{ flex: '0 0 auto', height: '1px', background: DIVIDER, margin: `${u(16)} 0` }} />;
}

function ExternalLink({ href, children, online, hook }) {
  const extra = hook ? { [hook]: '' } : {};
  return (
    <div style={{ ...LINK_ROW, marginTop: u(8) }}>
      <a href={href} target="_blank" rel="noopener noreferrer" style={LINK} {...extra}>
        {children}
      </a>
      <NeedsInternet online={online} />
    </div>
  );
}

export default function CreditsSheet({ from, variant = 'bottom', online = true, onClose, extra = null }) {
  return (
    <Sheet name="credits" title={BIBLE.credits.title} variant={variant} openerId={`${from}-credits-link`} onClose={onClose} closeLabel={BIBLE.credits.close} extra={extra}>
      <p style={{ ...LABEL, color: TEXT_MUTED }}>{BIBLE.credits.intro}</p>
      {TRANSLATION_IDS.map((id) => (
        <div key={id} data-credits-section={id} style={{ display: 'flex', flexDirection: 'column' }}>
          <Rule />
          <h3 style={HEADING}>{BIBLE.credits.headings[id]}</h3>
          <p style={{ ...LABEL, color: TEXT, marginTop: u(8) }}>{NOTICES[id]}</p>
          {CREDIT_LINKS[id].map((l) => (
            <ExternalLink key={l.href} href={l.href} online={online}>
              {l.text}
            </ExternalLink>
          ))}
        </div>
      ))}
      <Rule />
      <p style={{ ...LABEL, color: TEXT_MUTED }}>{BIBLE.credits.esvSentence}</p>
      <ExternalLink href={ESV_LINK} online={online} hook="data-esv-link">
        {BIBLE.credits.esvLink}
      </ExternalLink>
    </Sheet>
  );
}
