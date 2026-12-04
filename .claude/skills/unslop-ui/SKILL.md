---
name: unslop-ui
description: Make a screen stop looking AI-made without changing what it says, then check it against a practical UX audit checklist. Distilled from Bogdan Petrescu's (practical.ui) "unslopping app designs" series and his UX audit checklist. Use when building, reviewing or polishing any Craffé screen (customer pages, the barista board, the back office), alongside impeccable and emil-design-eng.
---

# Unslop a screen

AI-made screens fail the same way: every fact gets the same box, the same weight and the same accent, so nothing leads and the page reads as a template. Unslopping keeps the **same screen and the same information** and changes only how much each piece weighs. Never fix slop by removing data the person needs; re-weight it.

Craffé's own tokens, fonts and copy rules (no em or en dashes) still win over anything here.

## The order matters

Work top-down, one pass per step. Effects last: polish on a weak structure only makes the slop shinier.

1. **Layout first. Pick the one thing.** Ask what the person opens this screen to learn or do. That one thing becomes the biggest element and sits first in reading order (top left on a dashboard, top centre on a phone). Everything else steps down a size.
2. **Take the boxes out.** No cards inside cards. Group with space and a hairline instead of a border on every block. A card is earned by something you can tap, move or act on as a unit. A row of identical stat tiles is the classic tell.
3. **Make charts tell the story.** Title the chart with its takeaway ("Sales have grown every week since March"), not its type ("Revenue overview"). Label lines at their ends instead of a legend. Drop gridlines and decoration. Pick the form that matches the meaning (a timeline for a span of time, ranked bars instead of a donut for shares).
4. **Clean up tables.** Quiet header (no filled band), right-aligned tabular numbers, status as a dot plus a word, and colour only on the exception (Past due, Unpaid), never on the normal case.
5. **Name every icon.** Icon-only navigation looks tidy in a screenshot and costs every real user a guess. Icons sit beside words.
6. **One accent colour.** Use it for the main action and the current place. Colour otherwise carries meaning only: good or bad deltas, warnings. If everything is tinted, nothing is.
7. **Type that leads.** Big numbers can go lighter in weight with smaller units ("7h 42m": small h and m). Two families at most, body at least 14px, a strict heading, subheading, body ladder.
8. **A background that means something.** A plain wash is fine; a decorative gradient is slop. If the background changes, it should say something true about the moment (time of day, the brand's place, the state of the order).
9. **Fewer choices in the chrome.** Fewer tabs, fewer header buttons. Group the rest behind one clearly named control.
10. **Effects last.** Glass, glow, shadows and motion come after the structure works, and only where they explain depth or state.

## Audit checklist

Run it on every screen, at phone and laptop widths. A "no" is a finding.

**Navigation**
- Can people reach any destination in three taps or fewer?
- Is navigation the same on every page, in a familiar spot, with room for more items later?
- Is the current page obvious?
- Does the logo appear on every page and lead home?
- Is search quick to reach where lists are long?

**Content and readability**
- Plain words the audience uses; jargon cut or explained.
- A clear hierarchy that leads the eye to the important thing first.
- Body text 14px or larger; two font families at most.
- Every screen ends in a clear next step (a call to action).

**Usability**
- Controls look like what they do.
- Alerts and errors stand out from everything else.
- Forms say what they're for before you fill them in.
- Empty states say what to do next, not just that nothing is here.
- Destructive actions ask first, naming what will happen.
- Disabled controls say why they're disabled.

**Interface design**
- The most important items sit at the top of the hierarchy.
- The primary action looks different from secondary ones.
- Content follows an F (lists, dashboards) or Z (marketing) reading pattern.
- Enough space between sections that groups read as groups.
- Fonts and colours match the brand.
- Images are good quality and earn their space.
- Everything clickable has a hover state (and press feedback on touch).

**Responsiveness**
- Works at every size and orientation; no sideways page scroll.
- Overlays fit and close easily on a phone.
- Tap targets have room (44px; see the mobile rules in CLAUDE.md).
- Navigation, dialogs and forms adapt rather than shrink.

## How to report

For each finding give: the screen and width, what's there now, what it becomes, and which step or checklist line it breaks. Show current and proposed side by side where you can, and let the person approve each fix before building it.
