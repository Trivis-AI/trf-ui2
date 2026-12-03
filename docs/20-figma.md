# 20. ui2 in Figma

The design system has a Figma side: a library that mirrors `@trf/ui2` (tokens, icons,
components, page templates), with mobile kits for trivisapp on iOS and Android and a file of
App Store and Google Play screenshots built from them. Use it whenever a task needs a picture
rather than code: a quick prototype, an App Store or Google Play screenshot, a landing-page
shot, a design to agree on before building.

Code stays the source of truth. Figma is a mirror of it, synced from `src/styles/tokens.css`
and the component sources. When Figma and code disagree, code wins and Figma gets fixed.

> Status 2026-12-04: the web library is built from ui2 7.36.0 and published from the team
> folder, and so are the iOS and Android kits, built from trivisapp 2.3.0 (see "Mobile kits"
> below). The store screenshots are built, in English and Estonian (see "Store screenshots").

## Where things are

| What | Where |
|---|---|
| Figma team folder | "Trivis design system" in the Parik team (Professional plan, so no Code Connect). Figma now calls projects folders. |
| Web library | TRF UI2 (web), file key `olMB05d1OwUqYZ0osEaehg`, https://www.figma.com/design/olMB05d1OwUqYZ0osEaehg |
| Mobile kits | TRF Mobile iOS, file key `AlqbRaudHlVZKwXjnTh8l8`, https://www.figma.com/design/AlqbRaudHlVZKwXjnTh8l8 <br> TRF Mobile Android, file key `Aq2pIBGomvQxh4WHanMCc3`, https://www.figma.com/design/Aq2pIBGomvQxh4WHanMCc3 |
| Store screenshots | TRF Store screenshots, file key `nsV99xhNMbJnzklH2OLwIa`, https://www.figma.com/design/nsV99xhNMbJnzklH2OLwIa (a working file, not a library) |
| Manifest | `figma/library.json`: file keys, the ui2 version and tokens hash it was built from, the key, variants and properties of every component, and the key of every variable, style and icon. The mobile kits are under `mobile.ios` and `mobile.android`, same shape. The store file's pages, frames and exports are under `files.store`. |
| Store build script | `scripts/figma-store-screens.js`, the `use_figma` script that builds the store frames |
| Token export | `figma/tokens.json`, made by `node scripts/figma-tokens.mjs` |
| Icon export | `figma/icons.json`, made by `node scripts/figma-icons.mjs` |
| Variable sync | `node scripts/figma-variables-js.mjs` prints the `use_figma` script that upserts the variables |

## What the library holds

- **Variables.** Collection `Color` (modes Light, Dark): every colour token as `color/<token>`,
  the families as `chart/*`, `swatch/*`, `syntax/*`, the sidebar tones as `menu/*`, tints as
  `alpha/<token>-<pct>`, mode-dependent classes as `derived/*`, and `color/overlay` (the
  dialog backdrop). Collection `Size` (mode Value): `radius/*` and `space/*` in Tailwind's 4px
  steps (`space/2_5` is `p-2.5`). Each variable's WEB code syntax is the CSS it stands for.
- **Styles.** Text styles `Heading/H1..H3`, `Text/<size>/<weight>`, `Mono/<size>/<weight>`,
  `Display/*`; effect styles `Shadow/2xs..2xl`.
- **Icons.** The 165 Lucide icons the product imports, 16px, named `Icon/<LucideName>`.
- **Components.** Button, IconButton, Badge, StatusBadge, ColorBadge, ActionPill, Input,
  Textarea, SearchInput, Select, Field, Checkbox, Switch, Radio, Card, StatTile, Separator,
  Alert, Tooltip, EmptyState, MenuItem, MenuLabel, DropdownMenu, Dialog, DialogOverlay,
  TabItem, Tabs, SidebarItem, Avatar, Sidebar, TableHead, TableCell, TableExample, ShellBar,
  PageHeader, RecordHeader. Variant and property names follow the cva variants and React
  props; each description names the code it mirrors. `library.json` lists them all.
- **Templates** (page Templates, 1440x900): list page, record page, dashboard, dialog over a
  page, and the list page in dark mode. Built only from library instances; duplicate one to
  start a screen.

## Mobile kits

TRF Mobile iOS and TRF Mobile Android mirror the trivisapp app (Expo SDK 54), not ui2. Both
have the pages Cover, Getting started, Foundations, Icons, Components, Templates, and the same
component names, so a screen moves between them by swapping the library. Keys are in
`library.json` under `mobile.ios` and `mobile.android`.

- **Variables.** `Color` (Light, Dark): the palette of `src/constants/theme.ts` as `color/*`,
  `overlay/*`, `chat/*`, `chart/1..5`, `avatar/<hue>/fill|border` for the 11 org hues, and on
  iOS `apple-button/*`. `Size` (Value): `spacing/*`, `radius/*`, `icon/sm|md|lg`, `size/*`,
  `avatar/row|header`. The iOS and Android code syntax is the React Native expression
  (`Colors[scheme].text`, `Spacing.three`).
- **Text styles.** The `ThemedText` types plus the app's fixed text: Title, Subtitle, Heading,
  Body, Body semibold, Prose, Message, Button, Input, Error, Small, Small light, Small bold,
  Link, Tag, Code.
- **Icons.** iOS `sf/<symbol>` (35 SF Symbols), Android `feather/<name>` (30, from the app's
  own Feather font). 24px, one vector named `glyph` with its fill bound to `color/text`.
- **Components (25).** iOS/Status bar and iOS/Home indicator, or Android/Status bar and
  Android/Gesture bar; IconButton, GlassButton, Chip, GlassRow, OptionRow, GlassInput,
  SectionHeading, Composer, ChatBubble, DocRow, UploadProgress, TypingIndicator, CardSection,
  PlanCard, OrgAvatar, OrgTag, OrgIdentity, ChatHeader, NavBar, RecentRow, MoreButton,
  DetailRow, OrgRow. Each description names the trivisapp file and the values.
- **Templates** (iOS 402x874, Android 412x917): Chat / Empty, Chat / Conversation, Recents,
  Organizations, Settings, each again as `/ Dark`.

Platform differences, as in the app:

- iOS controls are liquid glass: a `color/background-element` fill at 60% plus the
  `Glass/Regular` effect. Android takes the app's solid fallback, so IconButton and GlassButton
  have `Style=Solid` there instead of `Glass`.
- iOS text uses Inter as a stand-in for SF Pro, which the plugin runtime lists but cannot render
  or measure. Android uses Roboto.
- SF Symbols are traced from the system font for mockups and store screenshots only, under
  Apple's SF Symbols licence. Never export them as app assets.
- Apple's iOS 26 kit refuses plugin imports ("Not permitted to upsert from library"), so the iOS
  status bar and home indicator are drawn in the kit. The Material 3 Design Kit imports fine;
  Android/Status bar wraps its status bar with the glyphs rebound to `color/text`.
- Stack headers: centred 17 semibold title on iOS, a bare back chevron and a left-aligned 20
  medium title on Android (NavBar `Style=Stack`).
- Texts come from `trivisapp/src/i18n/translations.ts` (EN and ET), not
  `services/translations.json`. Same invented companies as the web.
- A TEXT component property has one default for all variants: do not bind one where variants
  need different copy (ChatBubble, Composer and GlassButton have none for that reason).
- The Android GlassRow has no `Label` property (the iOS one has): set the characters of its
  text layer named `label`.

## Store screenshots

TRF Store screenshots (`files.store` in `library.json`) holds the trivisapp listing images,
English and Estonian. It uses the mobile kits for every screen and adds only the backdrop: a
`Store` colour collection, `Store/*` text styles, and the bezels `Device/iPhone` and
`Device/Android` on its Parts page.

| Page | Frames | Drawn at | Export (set on each frame) |
|---|---|---|---|
| App Store | 5 EN, 5 ET | 550x1195 | PNG at width 1320, giving 1320x2868 (iPhone 6.9") |
| Google Play | 5 EN, 5 ET | 675x1200 | JPG at width 1080, giving 1080x1920 (9:16) |
| Google Play, feature graphic | EN, ET | 1024x500 | JPG at 1x |

Store rules as checked on 2026-12-04: the App Store takes 1 to 10 iPhone screenshots, PNG or
JPEG, and the 6.9" set covers the smaller iPhones. trivisapp has no `supportsTablet`, so there
is no iPad set. Google Play wants phone screenshots at 9:16 and a 1024x500 feature graphic as
JPEG or 24-bit PNG without alpha. The JPG export has no alpha, so it passes.

- **Screens, the same five in each set:** 1 a conversation (an imported purchase invoice, the
  reply, a proposed plan), 2 the empty chat with quick actions, 3 organizations, 4 recents,
  5 settings in dark mode.
- **Look, from the landing page** (`trivislanding/src/styles.css`, `:root`): `store/ink`
  #131C22 behind, a `store/accent` #FA9600 glow behind the phone (ellipse, layer blur 150, 45%
  opacity), captions in Inter Light like the hero title, the wordmark in Unbounded Light with
  12% tracking. The screen's corners match the bezel's inner radius.
- **Copy** is in the `S` table of the script: captions of two lines, screen texts from
  `trivisapp/src/i18n/translations.ts`, the same invented companies. Roles stay "Owner" and
  "Accountant" in Estonian too, because the app shows the role as the API returns it.
- **Amounts and quantities use non-breaking spaces** (`1 071,36 €`, `120 m`),
  or the text breaks inside a number.
- **To rebuild or change copy:** edit the script, then paste the whole file as the code of
  one `use_figma` call on the store file, with `PLATFORM` set to `ios` or `android`. It
  replaces only its own sections on that page (on Google Play the feature graphics too) and
  returns the new frame ids: put them into `files.store.frames`. The Cover holds copies of
  three frames and does not follow a rebuild. For a one-off change, edit the frame in Figma.
- **To upload:** select the frames of one set and export. Upload by hand in App Store Connect
  and the Play Console, one language at a time. The Getting started page says the same.

## Starting a piece of Figma work

1. The Figma connector must be signed in for your profile (`/mcp`, then plugin:figma:figma).
2. Load the `figma:figma-use` skill before the first `use_figma` call. It is mandatory.
3. Read `figma/library.json`. Import what you need by key rather than searching by name:
   `figma.importComponentSetByKeyAsync(key)` for a `"type": "set"` entry,
   `figma.importComponentByKeyAsync(key)` for a component or an icon,
   `figma.importStyleByKeyAsync(key)` for a style,
   `figma.variables.importVariableByKeyAsync(key)` for a variable (keys under `variables.keys`
   and `mobile.<platform>.variables.keys`, by collection and name). Do not rely on
   `figma.teamLibrary` for variables: it lists only libraries the file has already enabled, so
   a new file sees none. An imported variable's collection, which dark mode needs, is
   `getVariableCollectionByIdAsync(variable.variableCollectionId)`. To search instead, pass the
   library's `libraryKey` from the manifest to `search_design_system` as `includeLibraryKeys`.
4. Make your work in a new file in the team project (or in the file the task names), never
   inside the library file. Start from a template where one fits.

## Rules

- **Tokens only.** Every fill, stroke, radius and gap is bound to a library variable, every
  text uses a library text style. No raw hex, no loose font sizes. Same doctrine as the code
  (`13-ai-coding-guidelines.md`). The one exception is Avatar, whose colour code computes per
  organisation.
- **Tinted fills use the `alpha/*` variables** (`alpha/destructive-10` is
  `bg-destructive/10`). A paint bound to a variable takes its opacity from the variable, so
  paint opacity on a bound fill is ignored. A tint the code uses that has no variable yet: add
  it to `alphaUses` in `scripts/figma-tokens.mjs` and sync.
- **Dark mode** is the `Color` collection's Dark mode: set it on a frame
  (`frame.setExplicitVariableModeForCollection(colorCollection, darkModeId)`) and everything
  inside follows.
- **Icons are the library's Lucide components**, named exactly like the `lucide-react` export
  (`FileText`). Need one that is not there? Add it to the library, do not paste an SVG.
- **Invented data only.** Companies: Põhjatäht OÜ, Saare Puit OÜ, Tammiku Ehitus OÜ,
  Linnamäe Disain OÜ, Kivisilla Logistika OÜ, Rannamõisa Köök OÜ, Nordwind Hosting GmbH.
  E-mail addresses on the reserved `.example` domain. No real customer, person or amount.
  Keep the numbers in one picture consistent (line totals add up, VAT is 24%).
- **Texts come from the product**, `services/translations.json`, in Estonian and English:

  ```bash
  jq -r --arg k '<trn-account-name>' '.translations[] | select(.key==$k) | "\(.ee) | \(.en)"' services/translations.json
  jq -r '.translations[] | select(.en|test("account name";"i")) | "\(.key) \(.ee) | \(.en)"' services/translations.json
  ```

  Where the product itself stays in one language (KMD line names, audit summaries), the picture
  does too.
- **Locale formats.** Estonian: space as thousands separator, comma decimals, `DD.MM.YYYY`,
  Estonian month names. English: `DD/MM/YYYY`.
- **The sidebar menu** comes from `services` (`defaultMenusForPackage` in
  `internal/service/service.go`); each group's colour and icon come from `COLORS` and `ICONS`
  in `trf-app-shell/src/AppShellLayout.tsx`. Staging (`origin/main`) and production
  (`origin/trivis`) can differ: say which one a picture shows, or crop the sidebar out. The
  library's Sidebar shows `origin/main` of 2026-12-03.

## Recipes and pitfalls

From the landing-page shots (2026-11-30), the library build (2026-12-03) and the store
screenshots (2026-12-04).

- A `use_figma` script that throws leaves nothing behind, so a batch either lands whole or not
  at all. Keep each script to one page.
- Frames made with auto layout get a white fill by default: set `fills = []` on wrapper
  frames.
- Append a node to its auto-layout parent before setting `layoutSizingHorizontal = "FILL"`,
  and call `resize()` before setting sizing modes (it resets them to FIXED).
- **Swapping an icon by script:** `instance.setProperties({ "Icon#..": key })` resets the
  icon's colour to the icon's own default, so a primary button's icon goes dark on dark. Use
  `nestedIcon.swapComponent(iconComponent)` instead, which keeps the variant's colour (the
  editor's own swap keeps it too). After a swap the nested instance takes the new icon's name,
  so find it by position or type, not by name.
- Recolour an icon instance by setting the strokes of its child named `stroke`.
- A cloned variant loses its text property references: set `componentPropertyReferences`
  again.
- Translate an instance with `setProperties` over its TEXT component properties. Direct edits
  to property-bound text in a fresh clone do not stick.
- `findOne` by name can hit a TEXT node named after its content (a breadcrumb "Tasks"): match
  on type and structure.
- Card and Dialog content: create an instance, set its properties, then `detachInstance()`
  and replace the `body` text in its `content` frame. The detached frame keeps its variable
  bindings and its nested button instances.
- Sidebar for another page: on a Sidebar instance, set the open group's row to
  `State: "Default"`, hide its `<Group> items` frame, and give the current group's row
  `State: "Has active"` with the fill `alpha/menu-<tone>-12`.
- A dialog over a page: the page frame, a DialogOverlay instance stretched over it, a Dialog
  instance centred on top.
- Focus rings are two spread drop shadows (ring 3px, offset 1px) bound to `color/field-ring`
  and `color/field-ring-offset`. They only render when the component has
  `clipsContent = true`.
- Geist Mono joins `--` into one long dash. The API cannot switch ligatures off, so keep
  command-line flags out of canvas text.
- The file thumbnail cannot be set by script: right-click the Cover frame, "Set as thumbnail".
- **Faded iOS glass instances:** in another file, instances of the iOS kit components that
  carry the `Glass/Regular` effect (GlassRow, OrgRow, GlassInput) come in with their fill at
  20% while the main component has 100% (reported to Figma 2026-12-04). After placing them, set
  each instance's `fills[0].opacity` back to its `mainComponent`'s; the store script's last
  loop does this. Android has no glass and is not affected.
- **2x export:** clone the frame, pin FILL-sized children to FIXED, `rescale(2)`, take
  `get_screenshot` with `maxDimension` 2880, delete the clone. For a narrow thumbnail, resize
  the clone to the target width first.

## Colour accuracy

ui2's tokens are oklch, and some values (the dark amber primary, chart, swatch and menu blues,
cyans and yellows, and their tints) lie outside sRGB; `figma-tokens.mjs` lists them on every
run. A Mac browser shows them in Display P3. `figma/tokens.json` carries both: `r/g/b`
gamut-mapped into sRGB (lightness and hue kept, chroma lowered) and `p3` the Display P3 value.
The web library file uses Figma's default colour profile, which is sRGB, so its variables hold
the sRGB values. A file that uses the library must stay on the same profile.

## Keeping Figma in step with code

- `node scripts/figma-tokens.mjs --check` fails when `tokens.css` changed after the last
  sync. Then:
  1. `node scripts/figma-tokens.mjs` to regenerate `figma/tokens.json`.
  2. `node scripts/figma-variables-js.mjs > sync.js` and run its text with `use_figma` on the
     library file. It upserts by name and never deletes, so it is safe to repeat.
     `--only <prefix>` limits it to new variables (`--only alpha/menu-`).
  3. Put the new `tokens.sha256` into `figma/library.json`.
  4. Republish the library in Figma.
- A component change in code that alters its look: update the Figma component in the same
  task, or log it under "Drift" below.
- New icons in the product: rerun `node scripts/figma-icons.mjs` and add the new ones as
  components on the Icons page (same recipe: 24px SVG rescaled to 16, flattened into one vector
  named `stroke`), then add their keys to `library.json`.
- New icons in trivisapp: trace them with `scripts/figma-sf-symbols.swift` (iOS) and
  `scripts/figma-feather.swift` (Android; usage at the top of each), add them on the kit's Icons
  page as 24px components with one vector named `glyph` bound to `color/text`, and add their keys
  under `mobile.<platform>.icons`. A changed token in `src/constants/theme.ts`: change the
  variable in both kits by hand and republish them.

## Drift

Known gaps between the library and the code, 2026-12-03:

- Not built yet: OrgTag, Popover, Sheet, Combobox and date picker, Toast (Sonner),
  DataTable toolbar and pagination, the collapsed 56px rail.
- The sidebar count pill uses `alpha/destructive-12` in both modes; code uses 16% in dark.
- Input `cell` variant (table cell editing) is not a variant yet.
