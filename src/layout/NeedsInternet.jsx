import { OFFLINE } from '../content/copy.js';
import { SIZE, TEXT_MUTED } from '../ui/tokens.js';

/* The label shown after an external link while the browser reports no connection (D-15, PWA-05). It renders nothing when
   online. The link beside it stays a live anchor; this only says the tap will not reach a page. Label size, italic
   (the weight stays 400) and TEXT_MUTED, and it wraps with its text so a long line never clips it. The leading space
   keeps it off the link in running text; data-needs-internet is the hook the e2e checks read. */
export default function NeedsInternet({ online = true }) {
  if (online) return null;
  return (
    <span data-needs-internet="" style={{ fontSize: SIZE.label, lineHeight: 1.4, fontStyle: 'italic', fontWeight: 400, color: TEXT_MUTED, overflowWrap: 'break-word' }}>
      {' ' + OFFLINE.needsInternet}
    </span>
  );
}
