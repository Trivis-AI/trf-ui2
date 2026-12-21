// Demos for the focus-flow components (task 311, first-run setup). Kept out of App.tsx,
// which only registers the sections.
import { useState } from "react";
import { Building2, CircleCheck, Package } from "lucide-react";
import {
  AddOnRow, Button, Card, CardContent, CountdownButton, Field, FileDropRow, FocusLayout, FocusLayoutChip, H1, IbanInput, ImageUpload,
  Logo, PlanCard, ProgressRing, Row, SegmentedControl, SetupChecklist, SetupChecklistDone, SetupChecklistGroup,
  SetupChecklistItem, Stack, StepProgress, Text, isValidIban,
} from "@trf/ui2";

const STEPS = [
  { id: "company", label: "Company" },
  { id: "invoices", label: "Invoices" },
  { id: "data", label: "Your data" },
  { id: "plan", label: "Plan" },
];

export function FocusLayoutDemo() {
  const [at, setAt] = useState(1);
  return (
    <div className="w-full overflow-hidden rounded-lg border border-border">
      <FocusLayout
        className="min-h-[30rem]"
        brand={
          <span className="flex items-center gap-2">
            <Logo size={24} />
            <span className="text-base font-semibold tracking-tight">Trivis</span>
          </span>
        }
        progress={
          <StepProgress steps={STEPS} current={STEPS[at].id} onBack={at > 0 ? () => setAt(at - 1) : undefined} />
        }
        aside={
          <>
            <FocusLayoutChip icon={<Package />}>Standard</FocusLayoutChip>
            <FocusLayoutChip icon={<Building2 />}>Põhjatuul Näidis OÜ</FocusLayoutChip>
          </>
        }
        footer={<Text size="xs" tone="muted">Theme, language and sign out sit here.</Text>}
      >
        <Stack gap={2}>
          <H1>{String(STEPS[at].label)}</H1>
          <Text tone="muted">One task per page, one column, nothing else to click.</Text>
        </Stack>
        <Row justify="between">
          <Button variant="ghost" onClick={() => setAt(Math.min(at + 1, STEPS.length - 1))}>Skip for now</Button>
          <Button onClick={() => setAt(Math.min(at + 1, STEPS.length - 1))}>Continue</Button>
        </Row>
      </FocusLayout>
    </div>
  );
}

export function StepProgressDemo() {
  const [at, setAt] = useState(2);
  return (
    <Stack gap={4} className="w-full max-w-xl">
      <StepProgress steps={STEPS} current={STEPS[at].id} onBack={at > 0 ? () => setAt(at - 1) : undefined} />
      <Row gap={2}>
        {STEPS.map((s, i) => (
          <Button key={s.id} size="sm" variant={i === at ? "primary" : "secondary"} onClick={() => setAt(i)}>
            {s.label}
          </Button>
        ))}
      </Row>
    </Stack>
  );
}

export function CountdownButtonDemo() {
  const [running, setRunning] = useState(false);
  const [fired, setFired] = useState(0);
  return (
    <Stack gap={3} className="w-full max-w-md">
      <Row gap={3} align="center">
        <CountdownButton
          size="lg"
          running={running}
          durationMs={5000}
          onElapsed={() => {
            setRunning(false);
            setFired((n) => n + 1);
          }}
          onClick={() => {
            setRunning(false);
            setFired((n) => n + 1);
          }}
        >
          Continue
        </CountdownButton>
        <Button variant="secondary" onClick={() => setRunning(true)}>Start the count</Button>
        <Button variant="ghost" onClick={() => setRunning(false)}>Stop</Button>
      </Row>
      <Text size="sm" tone="muted">
        Pressed {fired} times, by a click or by the count. With reduced motion set on the device it never
        presses itself.
      </Text>
    </Stack>
  );
}

export function SegmentedControlDemo() {
  const [who, setWho] = useState("one");
  const [vat, setVat] = useState("net");
  return (
    <Stack gap={4}>
      <SegmentedControl
        aria-label="I keep books for"
        value={who}
        onValueChange={setWho}
        options={[
          { value: "one", label: "one company" },
          { value: "several", label: "several companies of mine" },
          { value: "clients", label: "clients (accounting firm)" },
        ]}
      />
      <SegmentedControl
        aria-label="Prices"
        size="sm"
        value={vat}
        onValueChange={setVat}
        options={[
          { value: "net", label: "Without VAT" },
          { value: "gross", label: "With VAT" },
          { value: "off", label: "Disabled", disabled: true },
        ]}
      />
    </Stack>
  );
}

export function SetupChecklistDemo() {
  const [done, setDone] = useState<Record<string, boolean>>({ company: true, plan: true });
  const [wideOpen, setWideOpen] = useState(true);
  const items: [string, string, string, string][] = [
    ["company", "Company details", "", "Taken from the business register."],
    ["iban", "Bank account", "1 min", "Shown on every invoice you send."],
    ["logo", "Logo on invoices", "1 min", "A PNG or SVG works best."],
    ["mailbox", "Invoices from your own email", "2 min", "Connect Microsoft 365 or Google."],
    ["plan", "Plan: Standard", "", "Change it under Billing at any time."],
  ];
  const count = items.filter(([id]) => done[id]).length;
  return (
    <Row gap={6} align="start" className="w-full flex-wrap">
      <Card className="w-full max-w-md">
        <CardContent className="pt-6">
          <SetupChecklist title="Get Trivis ready" description="When you have time. Done things tick themselves." done={count} total={items.length}>
            <SetupChecklistGroup label="The basics">
              {items.map(([id, title, hint, text]) => (
                <SetupChecklistItem key={id} title={title} hint={hint || undefined} done={!!done[id]}>
                  <span>{text}</span>
                  <Button size="sm" variant={done[id] ? "secondary" : "primary"} onClick={() => setDone({ ...done, [id]: !done[id] })}>
                    {done[id] ? "Undo" : "Do it"}
                  </Button>
                </SetupChecklistItem>
              ))}
            </SetupChecklistGroup>
          </SetupChecklist>
        </CardContent>
      </Card>
      {/* On a wide page: groups side by side, each group's done items folded into one line, and the whole list folds under its header. */}
      <Card className="w-full">
        <CardContent className="pt-6">
          <SetupChecklist columns title="Get Trivis ready" done={3} total={9} open={wideOpen} onOpenChange={setWideOpen}>
            <SetupChecklistGroup label="The basics">
              {/* One click, nothing to explain: a plain row with its button at the right. */}
              <SetupChecklistItem title="Make your first invoice" action={<Button size="sm">New sales invoice</Button>} />
              <SetupChecklistItem title="Logo on invoices" hint="1 min"><span>A PNG or SVG works best.</span></SetupChecklistItem>
              <SetupChecklistItem title="Invoices from your own email" hint="2 min"><span>Connect Microsoft 365 or Google.</span></SetupChecklistItem>
              <SetupChecklistDone label="Done" items={["Company details", "Bank account", <a key="plan" href="#setup-checklist" className="underline-offset-4 hover:underline">Plan: Standard</a>]} />
            </SetupChecklistGroup>
            <SetupChecklistGroup label="Your data">
              <SetupChecklistItem title="Opening balances" hint="10 min"><span>Bring them over from your previous program.</span></SetupChecklistItem>
              <SetupChecklistItem title="Bank statement" hint="3 min"><span>Upload one and the payments are matched.</span></SetupChecklistItem>
            </SetupChecklistGroup>
            <SetupChecklistGroup label="People">
              <SetupChecklistItem title="Invite your accountant" hint="2 min"><span>Send an invitation by email.</span></SetupChecklistItem>
              <SetupChecklistItem title="Two-step sign-in" hint="2 min"><span>Add an authenticator app.</span></SetupChecklistItem>
            </SetupChecklistGroup>
          </SetupChecklist>
        </CardContent>
      </Card>
      <Row gap={4} align="center">
        <ProgressRing value={0}>0/5</ProgressRing>
        <ProgressRing value={0.4}>2/5</ProgressRing>
        <ProgressRing value={1}>5/5</ProgressRing>
        <ProgressRing value={0.66} size={28} thickness={3} />
        {/* Inside a filled button the ring takes the button's text colour. */}
        <Button size="sm">
          <ProgressRing value={0.25} size={18} thickness={3} tone="current" aria-hidden="true" />
          Setup 3/12
        </Button>
      </Row>
    </Row>
  );
}

const DEMO_ADDONS = [
  { key: "contracts", title: "Recurring invoices", description: "Contracts that invoice themselves every month.", price: 10 },
  { key: "warehouse", title: "Warehouses", description: "Stock, receipts and deliveries.", price: 2 },
  { key: "hr", title: "Payroll", description: "Salaries, holidays and the tax return.", price: 20 },
];
const eur = (n: number) => `${n.toFixed(2).replace(".", ",")} €`;

export function PlanCardDemo() {
  const [plan, setPlan] = useState("standard");
  const [addons, setAddons] = useState<string[]>(["contracts"]);
  const picked = DEMO_ADDONS.filter((a) => addons.includes(a.key));
  const total = 12 + picked.reduce((sum, a) => sum + a.price, 0);
  return (
    <Stack gap={4} className="w-full max-w-4xl">
      <div role="radiogroup" aria-label="Plan" className="grid w-full gap-4 pt-3 sm:grid-cols-3">
        <PlanCard
          name="Free"
          description="Try everything with real data before you pay for anything."
          price="0 €"
          priceNote="a month"
          features={["Every module open", "About 100 documents by hand, once"]}
          selected={plan === "free"}
          onClick={() => setPlan("free")}
        />
        <PlanCard
          name="Standard"
          description="Everyday bookkeeping for a small company."
          price={plan === "standard" ? eur(total) : eur(12)}
          priceNote="a month + VAT"
          features={["Sales and purchase invoices, ledger, bank, VAT returns", "About 100 documents a month with AI"]}
          selected={plan === "standard"}
          onClick={() => setPlan("standard")}
        >
          {plan === "standard" && picked.length > 0 && (
            <>
              <span className="flex justify-between text-muted-foreground"><span>Standard</span><span className="tabular-nums">{eur(12)}</span></span>
              {picked.map((a) => (
                <span key={a.key} className="flex justify-between text-muted-foreground"><span>{a.title}</span><span className="tabular-nums">{eur(a.price)}</span></span>
              ))}
            </>
          )}
        </PlanCard>
        <PlanCard
          name="Premium"
          description="When the company has payroll, stock or a sales team."
          price="60,00 €"
          priceNote="a month + VAT"
          badge="Recommended"
          features={["Everything in Standard", "Payroll, contracts, stock and sales included", "About 600 documents a month with AI"]}
          selected={plan === "premium"}
          onClick={() => setPlan("premium")}
        />
      </div>
      {/* Rows in one card, a line between them. Keyed by the plan, so the rows of a newly
          chosen plan rise in instead of swapping at once. */}
      <Card>
        <CardContent key={plan} className="animate-rise-in p-4">
          <Text weight="semibold">Add-ons</Text>
          <div className="divide-y divide-border">
            {DEMO_ADDONS.map((a) => plan === "premium" ? (
              <AddOnRow key={a.key} title={a.title} description={a.description} included="Included" />
            ) : (
              <AddOnRow
                key={a.key}
                title={a.title}
                description={a.description}
                price={`from ${eur(a.price)}`}
                priceNote="+ VAT a month"
                checked={addons.includes(a.key)}
                onCheckedChange={(on) => setAddons((now) => (on ? [...now, a.key] : now.filter((k) => k !== a.key)))}
              />
            ))}
          </div>
        </CardContent>
      </Card>
    </Stack>
  );
}

export function IbanInputDemo() {
  const [iban, setIban] = useState("EE382200221020145685");
  const [logo, setLogo] = useState<string | null>(null);
  const bad = iban.length >= 15 && !isValidIban(iban);
  return (
    <Row gap={6} align="start" className="w-full flex-wrap">
      <Field
        className="w-full max-w-sm"
        label="Bank account (IBAN)"
        htmlFor="demo-iban"
        error={bad ? "This is not a valid account number. Check it against your bank." : undefined}
        description={isValidIban(iban) ? "Valid account number." : "Shown in groups of four; stored without spaces."}
      >
        <IbanInput id="demo-iban" value={iban} onValueChange={setIban} aria-invalid={bad || undefined} placeholder="EE38 2200 2210 2014 5685" />
      </Field>
      <Field className="w-full max-w-sm" label="Logo on invoices">
        <ImageUpload
          src={logo}
          onFile={(file) => setLogo(URL.createObjectURL(file))}
          onRemove={() => setLogo(null)}
          placeholder="Choose your logo or drop it here"
        />
      </Field>
    </Row>
  );
}

export function FileDropRowDemo() {
  const [state, setState] = useState<"idle" | "busy" | "done">("idle");
  const [name, setName] = useState("");
  const [many, setMany] = useState<string[]>([]);
  const [refused, setRefused] = useState<string[]>([]);
  return (
    <Stack gap={3} className="w-full max-w-2xl">
      <FileDropRow
        title={state === "done" ? name : state === "busy" ? "Reading the file…" : "Your latest balance sheet or annual report"}
        hint={state === "done" ? "The assistant has it and shows you the balances before anything is posted." : "PDF or Excel. Drop it here or choose it."}
        browseLabel="Choose a file"
        accept=".pdf,.xlsx"
        busy={state === "busy"}
        icon={state === "done" ? <CircleCheck className="text-success" /> : undefined}
        action={state === "done" ? <Button variant="secondary" onClick={() => setState("idle")}>Another file</Button> : undefined}
        onFile={(file) => {
          setName(file.name);
          setState("busy");
          setTimeout(() => setState("done"), 1500);
        }}
      />
      <Text size="sm" tone="muted">Takes one file by drop or from the picker. It does not upload: the caller does, and says what became of the file.</Text>
      <FileDropRow
        title={many.length ? `${many.length} files taken` : "Your supplier invoices"}
        hint={many.length ? many.join(", ") : "PDFs or pictures, as many as you have. Drop them here or choose them."}
        browseLabel="Choose files"
        accept=".pdf,.png,.jpg,.jpeg"
        onFiles={(files) => { setMany(files.map((f) => f.name)); setRefused([]); }}
        onRejected={(files) => setRefused(files.map((f) => f.name))}
      />
      {refused.length > 0 && (
        <Text size="sm" tone="destructive" role="alert">Not taken, this kind of file cannot be read here: {refused.join(", ")}</Text>
      )}
      <Text size="sm" tone="muted">With onFiles it takes several files at once, by drop or from the picker. A file accept leaves out goes to onRejected: drop a text file here to see it.</Text>
    </Stack>
  );
}
