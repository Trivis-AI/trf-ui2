# PLAN: the @trf/ui2 library in Figma

Started 2026-12-03. Worktree `trf-ui2/.claude/worktrees/figma-library`, branch `figma-library`.

## Why

We often need to prototype in Figma quickly and draw screenshots for the App Store, Google Play
and the landing page. Until now each chat that did this built its own small kit inside its own
file (the "Trivis product shots" file of 2026-11-30 has 36 variables, 9 components and about 66
icons that nobody else can find). One proper library, mirrored from ui2 and findable from
any chat in any profile, replaces that.

## Decisions (Jaak, 2026-12-03)

- Figma plan: Professional team, no organisation. So: no Code Connect, libraries are published
  from a team project (not drafts), and a variable collection gets a limited number of modes.
- Palette: Trivis only, Light and Dark. The nine `.theme-*` palettes stay out.
- Mobile is in scope, iOS and Android as separate kits, because store screenshots differ.
- A fresh library file. The "Trivis product shots" file belongs to the landing-page work and is
  left alone; moving its screens onto this library is that work's call.
- Knowledge reaches other chats through the repo docs, a manifest of Figma keys, and a skill in
  `Coding/.claude/skills/`, not through Claude memory (memory is per profile).

## Shape

Figma team project "Trivis design system":

| File | Contents |
|---|---|
| TRF UI2 (web) | Variables, text styles, icons, components, patterns, page templates |
| TRF Mobile iOS | trivisapp tokens and glass components, iOS chrome, screen templates |
| TRF Mobile Android | the same for Android |
| TRF Store screenshots | App Store and Google Play frames at the required sizes, ET and EN |

Repo side, all in trf-ui2:

| Path | What |
|---|---|
| `scripts/figma-tokens.mjs` | `tokens.css` to `figma/tokens.json` (sRGB, gamut-mapped, plus P3); `--check` for drift |
| `figma/tokens.json` | generated, committed |
| `figma/library.json` | the manifest: file keys, ui2 version and tokens hash synced from, key of every variable, style, component and icon |
| `docs/20-figma.md` | how to use the library, rules and recipes |
| `Coding/.claude/skills/figma-proto/` | the skill other chats load |

## Phases

1. **Foundations (web).** Variables in collections `Color` (Light, Dark), `Size` (radius,
   spacing); `codeSyntax.WEB` is the real CSS token so design context returns `var(--x)`.
   Text styles from the `--text-*` scale in Geist and Geist Mono. The Lucide icons the product
   actually imports, as components named like the React export.
2. **Components (web), first set.** Button, Badge, StatusBadge, Input, Field, Textarea,
   SearchInput, Select, Checkbox, Switch, RadioGroup, Card, StatTile, Tabs, Alert, Dialog,
   DropdownMenu, Tooltip, Avatar, OrgTag, table head and cells, Sidebar, PageHeader,
   RecordHeader, EmptyState. Variant and property names match the cva variants and React props.
   Each one is checked side by side against the kitchen-sink demo.
3. **Patterns and templates (web).** App shell with the real sidebar menu, list page, record
   page, dashboard, dialog over a page, at 1440x900.
4. **Mobile.** trivisapp is not ui2: its own palette (`src/constants/theme.ts`: neutrals that
   mirror ui2, `Brand` #0080FF, `Danger`, `Success`, radius 10/12/16/22, 44pt controls,
   spacing 2 to 64) and its own components (`glass.tsx`: IconButton, GlassButton, Chip,
   GlassRow, OptionRow, GlassCard, GlassInput; `components/chat/`: ChatBubble, Composer,
   PlanCardView, DocRow, UploadProgress, QuickActions). System chrome (status bar, nav bar,
   tab bar, keyboard, sheets) is not redrawn: it comes from Apple's iOS kit and Google's
   Material 3 kit on Figma Community, duplicated into the team. Icons: SF Symbols on iOS,
   Feather on Android (Lucide is Feather's fork, so the Android kit reuses Lucide shapes).
5. **Store screenshots.** Frames at the current required sizes, caption over a device frame
   holding a real simulator capture or a template screen, ET and EN.
6. **Knowledge layer.** `library.json`, `docs/20-figma.md`, manifest entries in
   `docs/STRUCTURE.json` and `documentation/STRUCTURE.json`, one line in `Coding/CLAUDE.md`,
   the `figma-proto` skill. Acceptance: a fresh chat in another profile, asked to draw a screen
   in Figma, finds and uses the library unaided.
7. **Keeping it in sync.** `node scripts/figma-tokens.mjs --check` fails when tokens moved
   since the last sync; `/ui2-release` prints a reminder. Component changes are manual and
   tracked in `docs/20-figma.md`.

## Status

Updated 2026-12-04.

- [x] Worktree, `scripts/figma-tokens.mjs`, `figma/tokens.json` (152 colours x 2 modes,
      radius, spacing, type, shadows), `scripts/figma-variables-js.mjs` (variable sync)
- [x] `scripts/figma-icons.mjs`, `figma/icons.json` (165 Lucide icons the product imports)
- [x] Figma sign-in (Parik team, Professional)
- [x] Phase 1, foundations: file TRF UI2 (web) `olMB05d1OwUqYZ0osEaehg`, created in the team's
      drafts. 152 colour and 27 size variables, 31 text styles, 7 shadows, 165 icons, colour
      and type specimens.
- [x] Phase 2, components: 36 components and sets (list in `docs/20-figma.md`), each
      screenshot-checked against its source. Not built: OrgTag (and the rest under Drift).
- [x] Phase 3, templates: list, record, dashboard, dialog over page, dark list (dark mode
      checked through the whole tree).
- [x] `figma/library.json` with every component, style and icon key; `--check` passes.
- [x] `docs/20-figma.md` final for the web library.
- [x] Team folder "Trivis design system" created, file moved in and published (Jaak,
      2026-12-03); `library.json` has `"published": true` and the library key.
- [x] Phase 6: `docs/STRUCTURE.json` entry, `documentation` DESIGN.md section and two
      capabilities, one line in `Coding/CLAUDE.md`, the `figma-proto` skill.
- [ ] Phase 6 acceptance: a fresh chat in another profile, asked to draw a screen in Figma,
      finds and uses the library unaided.
- [x] Phase 7: drift reminder in `/ui2-release` (never blocks a release).
- [x] Phase 4, mobile kits (2026-12-03): TRF Mobile iOS `AlqbRaudHlVZKwXjnTh8l8` and TRF
      Mobile Android `Aq2pIBGomvQxh4WHanMCc3`, from trivisapp 2.3.0. Foundations, icons (35 SF
      Symbols, 30 Feather), 25 components each, 5 templates in light and dark, cover and getting
      started; keys in `library.json` under `mobile`. Apple's kit cannot be imported by plugins,
      so iOS chrome is drawn; the M3 status bar is wrapped.
- [x] Phase 4 hand-off: both files moved into the "Trivis design system" folder and published
      (Jaak, 2026-12-04); library keys in `library.json`, components found by
      `search_design_system` from the web file.
- [x] Phase 5, store screenshots (2026-12-04): file TRF Store screenshots
      `nsV99xhNMbJnzklH2OLwIa`, in the team's drafts. App Store 6.9" (1320x2868 PNG) and Google
      Play phone (1080x1920 JPG), five screens each in EN and ET, plus the 1024x500 feature
      graphic in both languages, cover and getting started. Screens are kit instances, not
      captures; the backdrop follows the landing page. Built by `scripts/figma-store-screens.js`,
      which was run again from the committed file to prove it; ids in `library.json` under
      `files.store`, kit variable keys added for both kits and the web library.
- [ ] Phase 5 hand-off (Jaak): move the file into the "Trivis design system" folder, set the
      Cover frame as thumbnail, read the Estonian captions.

## Notes

- 37 token values lie outside sRGB (dark amber primary, chart and menu blues and cyans). The
  script gamut-maps them CSS Color 4 style (keep lightness and hue, lower chroma) and keeps the
  Display P3 value too. Which one goes into Figma depends on the files' colour profile.
- Lessons from the 2026-11-30 build (`~/trivis-shots-ref/figma/state.json`) go into
  `docs/20-figma.md`, so they stop living on one machine.
