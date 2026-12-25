# Focus flows: FocusLayout, StepProgress, CountdownButton, SegmentedControl, SetupChecklist, ProgressRing, PlanCard, AddOnRow, IbanInput, ImageUpload, FileDropRow

> **Status: ready** · `import { FocusLayout, FocusLayoutChip, StepProgress, CountdownButton, SegmentedControl,
> SetupChecklist, SetupChecklistGroup, SetupChecklistItem, SetupChecklistDone, ProgressRing, PlanCard, AddOnRow, IbanInput,
> ImageUpload, FileDropRow, isValidIban, formatIban, normalizeIban } from "@trf/ui2"` · source:
> `src/components/{focus-layout,step-progress,countdown-button,segmented-control,setup-checklist,progress-ring,plan-card,add-on-row,iban-input,image-upload,file-drop-row}.tsx`

Built for the first-run setup in frontlogin (task 311, design mock
`frontlogin/docs/prototypes/onboarding-flow.html`). Nothing in them is specific to setup.

## FocusLayout

A whole page for one task, without the app shell: top bar, one centred column, quiet controls
bottom left. Use it where the menu would only distract. Inside the shell use `Page`.

```tsx
<FocusLayout
  brand={<Logo size={22} />}
  progress={<StepProgress steps={steps} current="invoices" onBack={goBack} />}
  aside={<FocusLayoutChip icon={<Building2 />}>{company.name}</FocusLayoutChip>}
  footer={<ThemeAndLanguage />}
  size="sm"            // sm (default, forms) · md · lg (wide content such as plan cards)
>
  …the step
</FocusLayout>
```

It is `min-h-dvh`; pass a `className` with another `min-h-*` to embed it (the demo does).

The top bar is sized by its own width (a container query), not the window's. From 80rem it is
one row with the progress in the middle of the page, between the brand and the chips; chips that
need more than their half of the bar push the progress aside, it never runs under them. Below
80rem the progress has a row of its own, centred, under the brand and chips. With a
`StepProgress` the bars line up with the `sm` column and the back chevron hangs to their left.

Put facts in `aside` as `FocusLayoutChip` (icon + text): always one line, a long name is cut
with an ellipsis at 14rem. Do not hand-build them from `Badge`, which wraps.

Moving between steps: pass `transitionKey` (the step's id) and `direction` ("forward" or
"back"). When the key changes the column comes in from that side with a short fade
(`animate-step-in`, `animate-step-in-back`; 0.32 s, off with reduced motion), so a step change
reads as movement instead of a swap. Without `transitionKey` nothing animates.

`FocusLayoutChip` is the chip for the bar's right side (the plan, the company): an outline
badge with an optional icon that truncates instead of wrapping.

## StepProgress

One bar and label per step; steps before `current` are done (success tone). Not clickable on
purpose: a person goes forward by finishing the step and back by `onBack`, which adds a single
chevron. Leave `onBack` out on the first step; the bars keep their place. When the component
itself is narrower than 28rem only the current step's label shows. For an accordion of steps on one page use `StepCard`.

## CountdownButton

A primary button that presses itself: the fill runs left to right for `durationMs` (default
5000), then `onElapsed` fires once. A click before that is the ordinary `onClick`.

```tsx
<CountdownButton running={auto} onElapsed={next} onClick={next}>Continue</CountdownButton>
```

Rules for using it:

- Only where the next action is almost always wanted and nothing is lost if it fires.
  Whatever it triggers must be undoable or harmless.
- The parent owns `running` and turns it off on any sign that the person is still deciding
  (another choice, a field edit, leaving the step).
- Say next to it that it will carry on by itself, in words.
- With `prefers-reduced-motion: reduce` it never counts and never fires: it is a plain button.
  The animation lives in `tokens.css` (`--animate-countdown-fill`).

## SegmentedControl

Two to four mutually exclusive choices on one line, one always selected. A radio group drawn
as one control: arrow keys move the choice. Give it an `aria-label` or `aria-labelledby`.
`size="sm"` for toolbars. Use `Select` for more options, `Tabs` when the choice swaps panels.
The selected state is one thumb that slides to the chosen option (0.2 s, off with reduced
motion); it is measured from the options, so it follows label and width changes.

```tsx
<SegmentedControl
  aria-label="Prices"
  value={vat} onValueChange={setVat}
  options={[{ value: "net", label: "Without VAT" }, { value: "gross", label: "With VAT" }]}
/>
```

## SetupChecklist, ProgressRing

A list of things to set up with a ring that shows how far along it is. No card of its own:
put it in a `Card`, a popover or a page section.

```tsx
<SetupChecklist title="Get Trivis ready" description="When you have time." done={2} total={5}>
  <SetupChecklistGroup label="The basics">
    <SetupChecklistItem title="Bank account" hint="1 min" done={hasIban}>
      <span>Shown on every invoice you send.</span>
      <Button size="sm" onClick={openBank}>Add the account</Button>
    </SetupChecklistItem>
  </SetupChecklistGroup>
</SetupChecklist>
```

An item with children opens and closes on click (pass `open` and `onOpenChange` to control it).
`done` should come from real data, not from the click.

A list that should fold away rather than disappear takes `open` and `onOpenChange` on
`SetupChecklist`: the header (ring and title) becomes the button, with a chevron, and stays
when the list is folded. Remember the choice where the host remembers such things.

An item that is one click and needs no explaining takes `action` in place of children: a
small button at the right end of a plain row that does not open.

```tsx
<SetupChecklistItem title="Make your first invoice" done={hasInvoice}
  action={<Button size="sm" asChild><a href={newInvoice}>New invoice</a></Button>} />
```

To keep a long list short:

- `columns` on `SetupChecklist` lays the groups side by side where the list itself has the
  room (two from about 670 px wide, three from about 1020 px). It measures the list, not the
  window, so it is safe beside a menu or a side panel. The groups run down each column in
  their order, and the columns are balanced by how many rows each group has (its items and
  its done line), so a short group sits under another instead of leaving a gap beside a
  long one. Opening an item does not move any group to another column.
- `SetupChecklistDone` folds a group's done items into one line: one tick and the titles.
  Put it last in the group, after the items still to do, and give it only the done ones.
  A title can be a link when the done thing can still be changed.

```tsx
<SetupChecklistGroup label="The basics">
  <SetupChecklistItem title="Logo on invoices" hint="1 min">…</SetupChecklistItem>
  <SetupChecklistDone label="Done" items={["Company details", "Bank account"]} />
</SetupChecklistGroup>
```
 `ProgressRing` alone: `value` 0..1,
`size` and `thickness` in pixels, children as the label in the middle; a full ring turns success.
Inside a filled button or badge pass `tone="current"`: the ring is drawn in the text colour of
what it sits on (the primary tone would vanish into a primary fill), and a full ring stays that colour.

## PlanCard

A plan to choose: name, who it is for, price, what is in it, an optional flag on the top edge.
A large radio option like `RadioCard`; put the cards in a `role="radiogroup"` grid and give the
grid a little top padding when a card has a `badge`. `children` show under a rule at the
bottom (add-ons switched on, the total): text only, because the card is one button.

## AddOnRow

One optional extra beside a plan, as a row: what it is on the left, what it costs and a switch
on the right. The whole row is the switch's label. Controlled (`checked`, `onCheckedChange`);
the caller adds the prices up and shows the sum (in the selected `PlanCard`, or in a total
under the rows). An extra the chosen plan already has takes `included="Included"`: a tick and
that text in place of the price and the switch. Rows have no box of their own: put them in one
`Card`, inside a `divide-y divide-border` block.

A part that appears or changes in place (these rows under a newly chosen plan, a detail a
switch opens) can take `animate-rise-in`: a short fade and rise, off with reduced motion. Give
the part a `key` that changes with what it shows, so it plays again.

## IbanInput

Shows the account number compact (upper case, no spaces) in the mono face and hands back the
same form through `onValueChange`. Not in groups of four: in a field that reads as a card number.
Spaces pasted with the number are dropped. Validation is the caller's: `isValidIban(value)` checks the length for
the country and the mod-97 sum, nothing about whether the account exists. Complain only once
the person has typed enough to judge (`isFullLengthIban(value)` says the number is whole, so a
failing one is wrong and not merely unfinished); pass `aria-invalid` and put the message in `Field`.

## ImageUpload

One image, picked or dropped (a logo, a signature). Shows the image when `src` is set, a dashed
drop target when not. It never uploads: `onFile` hands over the file, the caller uploads it and
sets `src`. `onRemove` adds a remove button. For a list of files use `AttachmentDropzone`.

## FileDropRow

A place to drop one file, as a row: icon, what to drop, a quiet hint, a button for the picker.
The whole row takes the drop; `accept` is checked on a drop as well. It never uploads: `onFile`
hands the file over. Show what became of it through the same props: `busy` (a spinner, no
button), then another `title` and `hint`, an `icon` (a tick) and an `action` in place of the
button (a link to where the file went).

```tsx
<FileDropRow
  title="Your latest balance sheet or annual report"
  hint="PDF or Excel."
  browseLabel="Choose a file"
  accept=".pdf,.xlsx"
  busy={sending}
  onFile={send}
  onRejected={(files) => setError(`${files.map((f) => f.name).join(", ")}: use a PDF or Excel file.`)}
/>
```

`onFiles` in place of `onFile` takes several files in one call. A file that `accept` leaves out
(a drop skips the picker's filter) goes to `onRejected`. Always pass it and say that the file was
not taken: without it the row leaves the file out silently and the page looks as if nothing happened.
When one drop holds both kinds, `onRejected` is called after `onFile` or `onFiles`, so a caller that
clears its messages when files arrive still shows this one.

## Related

- [layout.md](layout.md) (`Page`) · [step-card.md](step-card.md) · [cards.md](cards.md) (`RadioCard`)
- [inputs.md](inputs.md) · [attachment-dropzone.md](attachment-dropzone.md) · [button.md](button.md)
