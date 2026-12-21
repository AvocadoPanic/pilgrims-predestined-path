# Phase 7: Your Translation, Even Offline - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md; this log preserves the alternatives considered.

**Date:** 2026-12-16
**Phase:** 07-your-translation-even-offline
**Areas discussed:** Verse text: source and review; Picker and credits panel; Where translations disagree; Offline notice and links; Release and models

---

## Verse text: source and review

| Option | Description | Selected |
|--------|-------------|----------|
| Script, official sources | Local script pulls from ESV API, NET labs.bible.org, public-domain KJV; committed files with provenance; second-source cross-check | ✓ |
| Copy by hand from publisher sites | Manual copy, then a test against a second source | |
| You decide | Claude picks per translation | |

| Option | Description | Selected |
|--------|-------------|----------|
| Whole verses everywhere | Every quote in full in every translation; partial BSB quotes widen | ✓ |
| Same span per translation | Cut matching clauses by hand | |
| You decide | Whole verses by default, cut where too long | |

| Option | Description | Selected |
|--------|-------------|----------|
| Exactly as published | Character for character, unmatched speech marks included | ✓ |
| Balance or strip unmatched marks | Normalize marks, note it in credits | |
| You decide | Follow each publisher's guidelines | |

| Option | Description | Selected |
|--------|-------------|----------|
| Ship on automated checks | No user review; cross-check, caps and coverage tests | ✓ |
| Sign-off sheet for verses | Blocking sheet of every verse x 4 | |
| Only the three disputed verses | Short sheet for Acts 13:48, Rom 9:22, 1 Tim 2:4 | |

**User's choice:** all recommended options.

---

## Picker and credits panel

| Option | Description | Selected |
|--------|-------------|----------|
| Four buttons, like Graphics | Reuse graphicsControl on setup and Settings | ✓ |
| Dropdown | Native select | |
| Settings sheet only on setup | One summary line on setup | |

| Option | Description | Selected |
|--------|-------------|----------|
| Setup + Settings link | "Bible credits" link opens one panel | ✓ |
| Also on the end screen | Plus an end-screen credits line | |
| Under each verse | Notice line under every verse | |

| Option | Description | Selected |
|--------|-------------|----------|
| Each publisher's own site | esv.org, netbible.org, Berean Bible site, public-domain KJV reader | ✓ |
| One site for all four | e.g. Bible Gateway | |
| You decide | Research picks | |

| Option | Description | Selected |
|--------|-------------|----------|
| BSB (Recommended) | Public domain, what cards show today | |
| ESV | Most familiar to Reformed churches | |
| KJV | Most recognized, harder for kids | |

**User's choice:** first three recommended; default translation "NET" (typed in as Other).

---

## Where translations disagree

| Option | Description | Selected |
|--------|-------------|----------|
| Fixed note, key phrase in all four | Same note for every pick, phrases tested against stores | ✓ |
| Note adapts to the pick | Four variants per note | |
| One sentence, no quotes | Generic "translations differ" line | |

| Option | Description | Selected |
|--------|-------------|----------|
| Audit all prose | Every plain answer, Go deeper body, quiz option; Romans 9:16 inline quote switches | ✓ |
| Only the three named verses | Fix just those | |
| Leave prose, label it | Inline quotes stay BSB | |

| Option | Description | Selected |
|--------|-------------|----------|
| Short sign-off sheet | Before/after rewrites plus the three notes | ✓ |
| Ship on checks | No review | |
| Notes only | Approve notes, rewrites ship on checks | |

| Option | Description | Selected |
|--------|-------------|----------|
| Wording + why it matters | No Greek, tone matches card, no new side-taking | ✓ |
| Add the Greek word | Plus a lexicon-cited Greek term | |
| Wording only | Phrases, no commentary | |

**User's choice:** all recommended options.

---

## Offline notice and links

| Option | Description | Selected |
|--------|-------------|----------|
| Small note wherever you are | One-time polite note on setup or play | ✓ |
| Setup screen only | Waits for setup | |
| Stays in Settings too | Plus a permanent Settings line | |

| Option | Description | Selected |
|--------|-------------|----------|
| Stay, with a label | Tappable, "(needs internet)" only while offline | ✓ |
| Disabled while offline | Plain text until online | |
| Always labeled | Marker on every external link | |

| Option | Description | Selected |
|--------|-------------|----------|
| Plain + light wink | Fact, then a short joke; on the sign-off sheet | ✓ |
| Plain only | "Ready to play offline." | |
| You decide | Ships on checks | |

**User's choice:** all recommended options.

---

## Release and models

| Option | Description | Selected |
|--------|-------------|----------|
| Push 6.1 first, separately | 6.1 gets its own go-ahead and push after WR-01 | ✓ |
| One push for 6.1 + 7 | Release together at the end of Phase 7 | |
| Decide later | Leave out of Phase 7 context | |

| Option | Description | Selected |
|--------|-------------|----------|
| No pin, use GSD config | As Phase 6.1 D-20 | ✓ |
| Fable for UI and planning | As Phase 6 D-22 amended | |
| Opus for everything | Explicit Opus pin | |

---

## Claude's Discretion

- Static vs per-translation split verse stores (all precached either way)
- Bringing the four missing EB Garamond woff2 files into the precache
- Storage key names and store shapes under `ppp:`
- Offline and offline-ready detection mechanism
- Exact UI wording of picker, credits link and link label, under the copy rules

## Deferred Ideas

- Same game on separate devices: user asked mid-discussion how far it got. Not built; was out of scope (PROJECT.md:59, REQUIREMENTS.md:110). After the discussion the user removed that exclusion and it became Phase 9 (Same Game on Separate Devices), after Phase 8 moves the site to pilgrims.519green.net.
- V2-01 read-aloud, V2-02 parallel verse view stay in v2.
