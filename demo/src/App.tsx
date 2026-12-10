import { createContext, Fragment, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import {
  Moon, Sun, Search, Save, Trash2, Info, Inbox,
  BadgeDollarSign, Receipt, ScrollText, Handshake, PieChart, Settings,
  Palette, Atom, Combine, Layers, MoreHorizontal, Copy, Pencil, ChevronRight,
  FileText, ImageIcon, X, Download, Eye, Check,
  Landmark, Banknote, CreditCard, Repeat, RefreshCw, ExternalLink, ChevronsUpDown, Package, Radio,
  House, Bot, Warehouse, Percent, Building2, Plus, LogOut, Gauge,
  type LucideIcon,
} from "lucide-react";
import {
  ActionPill, Alert, AlertDescription, AlertTitle, ChatMessage, TypingIndicator, Avatar, AvatarColorPicker, type AvatarColor, OrgTag,
  Attachment, AttachmentAction, AttachmentActions, AttachmentContent,
  AttachmentDescription, AttachmentGroup, AttachmentMedia, AttachmentTitle, AttachmentTrigger,
  AttachmentDropzone, type AttachmentDropzoneFile,
  AppShell, Badge, Button, cn, type ColumnDef, DataTable, useScrollbarActivity,
  BrandMark, AppleMark, GoogleMark, BRAND_MARKS,
  Sidebar, SidebarContent, SidebarFooter, SidebarHeader, SidebarMenu,
  SidebarMenuButton, SidebarMenuItem, SidebarMenuSub, SidebarProvider, SidebarTrigger, SidebarMobileTrigger, useSidebar, type SidebarColor,
  Combobox, type ComboboxPreset, AsyncCombobox, EntityCombobox, type EntityComboboxItem, OrgSwitcher, type OrgSwitcherOrg, Calendar, DatePicker, DateTimePicker, MonthPicker, type DateRange, type DateRangePreset, RadioCard, PalettePicker, PaletteSwatches, TableCard,
  StatementTable, type StatementRow,
  EditableGrid, type EditableGridColumn, type EditableGridRow,
  Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle,
  Checkbox, ConfirmDialog, useConfirm, Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader,
  DialogTitle, DialogTrigger,
  FloatingWindow, FloatingWindowClose, FloatingWindowContent, FloatingWindowHeader, FloatingWindowTitle, FloatingWindowTrigger,
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuCheckboxItem,
  DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuShortcut, DropdownMenuTrigger,
  Board, CopyField, EmptyState, MultiSelect, Field, Grow, H1, H2, H3, InfoField, InfoGrid, Input, Label, LoadingState, Markdown, MarkdownEditor, SearchInput, SecretReveal,
  Logo, PageHeader, RecordHeader, SelectionBarAction, SelectionBarFacts, SelectionBarGroup, QuantityInput, Row, Stack, StepCard, StatTile, CountRow, DeadlineItem, Meter, Text, RadioGroup, RadioGroupItem, Select, SelectContent,
  SelectItem, SelectTrigger, SelectValue, SimpleSelect, Separator, Skeleton, Spinner, StatusBadge, type StatusTone,
  ColorBadge, ColorSwatchPicker, SWATCH_COLORS, type SwatchColor, Switch, Tabs, TabsContent, TabsList,
  TabsTrigger, Table, TableBody, TableCell, useColumnLayout,
  TableFooter, TableHead, TableHeader, TableRow, Textarea, Tooltip, TooltipContent,
  TooltipProvider, TooltipTrigger,
  ChartContainer, ChartTooltip, ChartTooltipContent, ChartLegend, ChartLegendContent, type ChartConfig,
  Toaster, toast,
  setDateTimePrefs, getDateTimePrefs, useDateTimePrefs, formatDate, formatDateTime, formatMonth,
  DATE_FORMAT_PRESETS, TIME_FORMAT_PRESETS,
} from "@trf/ui2";
import {
  AreaChart as RAreaChart, Area, CartesianGrid, XAxis, YAxis,
  BarChart as RBarChart, Bar,
  PieChart as RPieChart, Pie,
  RadarChart as RRadarChart, Radar as RRadar,
  RadialBarChart as RRadialBarChart, RadialBar,
  PolarGrid, PolarAngleAxis, PolarRadiusAxis,
} from "recharts";
// Server-driven table infra + standard cell renderers, consumed from the barrel.
import {
  ServerDataTable, TablePage, TableFilterBar, TableFilterNotice, TableColumnOptions, useTableQuery,
  TableViewToggle, type TableViewMode,
  StatusCell, MoneyCell, MonoCell, DateCell, TextCell, IconCell, ActionsCell, InvoiceStatusCell,
  AmountBreakdown, EditableDataTable, RowEditModal, type RowEditField,
  RecordPaymentDialog,
} from "@trf/ui2";
import {
  queryTable, mutateRow, STATUS_OPTIONS, METHOD_OPTIONS, TOTAL_ROWS,
  type InvoiceRow, type InvoiceStatus, type PaymentMethod,
} from "./mock/server";
import type { LiveChange } from "@trf/ui2";
import { useMockQuery } from "./mock/use-mock-query";
import {
  CountdownButtonDemo, FileDropRowDemo, FocusLayoutDemo, IbanInputDemo, PlanCardDemo, SegmentedControlDemo,
  SetupChecklistDemo, StepProgressDemo,
} from "./focus-flow-demos";

/* ------------------------------------------------------------------ helpers */

const FONT_SCALE = { S: 0.9, M: 1, L: 1.15 } as const;
type SizeBracket = keyof typeof FONT_SCALE;

// Injected by Vite from the @trf/ui2 package version (tracks the cut tag).
declare const __UI2_VERSION__: string;

function SidebarBrand({ label = "TRF", version }: { label?: string; version?: string }) {
  const { collapsed } = useSidebar();
  return (
    <div className="flex w-full items-center gap-2 overflow-hidden px-4 py-3">
      <Avatar name={label} colorKey={label} size={24} className="shrink-0" />
      <span
        className={cn(
          "flex items-baseline gap-1.5 overflow-hidden whitespace-nowrap font-semibold transition-[max-width,opacity] duration-200",
          collapsed ? "max-w-0 opacity-0" : "max-w-[12rem] opacity-100"
        )}
      >
        {label}
        {version ? (
          <span className="text-xs font-normal text-muted-foreground">v{version}</span>
        ) : null}
      </span>
    </div>
  );
}

/* ----------------------------------------------------- section: Combobox */

const CUSTOMERS = [
  "100 Meedia Brändi OÜ", "Triiberg AS", "Foam Labs", "Northwind OÜ",
  "Põhjala Logistika AS", "Sinilill Kohvik OÜ", "Estkapital Invest AS", "Kalev & Pojad OÜ",
].map((name) => ({ value: name, label: name }));

function QuantityInputDemo() {
  // Short codes and the long ones the lane has to make room for.
  const UNITS = [
    { id: "tk", label: "tk" },
    { id: "h", label: "h" },
    { id: "kg", label: "kg" },
    { id: "km", label: "km" },
    { id: "päev", label: "päev" },
    { id: "komplekt", label: "komplekt" },
  ];
  const [qty, setQty] = useState("123456");
  const [unit, setUnit] = useState("päev");
  return (
    <Field
      label="Quantity"
      description="Unit code rides inside the field and the lane is as wide as the unit; hover reveals the picker's chevron, clicking the code swaps the unit."
      className="sm:col-span-2 max-w-48"
    >
      <QuantityInput
        value={qty}
        onValueChange={setQty}
        units={UNITS}
        unitId={unit}
        onUnitChange={setUnit}
        variant="default"
        aria-label="Quantity"
      />
    </Field>
  );
}

function SearchInputDemo() {
  const [q, setQ] = useState("invoice");
  return (
    <Field label="Search" htmlFor="search" description="Leading icon + clear button; forwards all Input props." className="sm:col-span-2">
      <SearchInput
        id="search"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        onClear={() => setQ("")}
        placeholder="Search…"
      />
    </Field>
  );
}

const ACCOUNTS = [
  { code: "400", name: "Kaubad, toore, materjal ja teenused" },
  { code: "401", name: "Elekter, vesi, küte" },
  { code: "410", name: "Tööjõukulud" },
  { code: "271", name: "Kapitalirent (lühiajaline)" },
  { code: "281", name: "Kapitalirendi kohustus (pikaajaline)" },
  { code: "153", name: "Masinad ja seadmed" },
  { code: "154", name: "Muu materiaalne põhivara" },
  { code: "100", name: "Kassa" },
].map((a) => ({ value: a.code, label: `${a.code} ${a.name}`, data: { code: a.code } }));

const ACCOUNT_PRESETS: ComboboxPreset<{ code: string }>[] = [
  { label: "Expenses", match: (o) => !!o.data?.code.startsWith("4") },
  { label: "Leasing", match: (o) => !!o.data && (o.data.code.startsWith("27") || o.data.code.startsWith("28")) },
  { label: "Fixed assets", match: (o) => !!o.data?.code.startsWith("15") },
  { label: "All", match: () => true },
];

function ComboboxDemo() {
  const [customer, setCustomer] = useState("Triiberg AS");
  const [account, setAccount] = useState("400");
  return (
    <>
      <Field label="Customer" htmlFor="customer" className="w-72">
        <Combobox
          id="customer"
          options={CUSTOMERS}
          value={customer}
          onChange={setCustomer}
          placeholder="Pick a customer…"
          searchPlaceholder="Search customers…"
          emptyText="No customer found."
        />
      </Field>
      <Field label="Account" htmlFor="account" description="With category preset pills." className="w-72">
        <Combobox
          id="account"
          options={ACCOUNTS}
          presets={ACCOUNT_PRESETS}
          value={account}
          onChange={setAccount}
          placeholder="Select account…"
          searchPlaceholder="Search accounts…"
          emptyText="No account found."
        />
      </Field>
    </>
  );
}

/* ----------------------------------------------- section: AsyncCombobox */

type Cpa = { id: string; code: string; description: string; level: number };

const CPA_CODES: Cpa[] = [
  { id: "01.11", code: "01.11", description: "Growing of cereals and oil seeds", level: 4 },
  { id: "10.71", code: "10.71", description: "Manufacture of bread; fresh pastry", level: 4 },
  { id: "26.20", code: "26.20", description: "Manufacture of computers", level: 4 },
  { id: "41.00", code: "41.00", description: "Construction of buildings", level: 3 },
  { id: "49.41", code: "49.41", description: "Freight transport by road", level: 4 },
  { id: "62.01", code: "62.01", description: "Computer programming services", level: 4 },
  { id: "62.02", code: "62.02", description: "Computer consultancy services", level: 4 },
  { id: "70.22", code: "70.22", description: "Business & other management consultancy", level: 4 },
];

// Fake server: case-insensitive match on code or description, with latency.
function searchCpaCodes(query: string): Promise<Cpa[]> {
  const q = query.trim().toLowerCase();
  return new Promise((resolve) =>
    setTimeout(
      () =>
        resolve(
          CPA_CODES.filter(
            (c) => c.code.includes(q) || c.description.toLowerCase().includes(q)
          )
        ),
      600
    )
  );
}

const MIN_CHARS = 2;

function AsyncComboboxDemo() {
  const [query, setQuery] = useState("");
  const [items, setItems] = useState<Cpa[]>([]);
  const [loading, setLoading] = useState(false);
  const [value, setValue] = useState<string>();
  const [label, setLabel] = useState<string>();

  useEffect(() => {
    if (query.trim().length < MIN_CHARS) {
      setItems([]);
      setLoading(false);
      return;
    }
    let cancelled = false;
    setLoading(true);
    searchCpaCodes(query).then((res) => {
      if (cancelled) return;
      setItems(res);
      setLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, [query]);

  const picker = (disabled?: boolean) => (
    <AsyncCombobox<Cpa>
      items={items}
      getKey={(c) => c.id}
      getLabel={(c) => `${c.code} — ${c.description}`}
      renderItem={(c) => (
        <>
          <span className="shrink-0 font-mono text-primary">{c.code}</span>
          <span className="flex-1 truncate">{c.description}</span>
          <Badge variant="secondary" className="shrink-0">L{c.level}</Badge>
        </>
      )}
      query={query}
      onQueryChange={setQuery}
      debounceMs={250}
      loading={loading}
      minChars={MIN_CHARS}
      value={value}
      selectedLabel={label}
      onChange={(v, item) => {
        setValue(v);
        setLabel(item ? `${item.code} — ${item.description}` : undefined);
      }}
      placeholder="Pick a CPA code…"
      searchPlaceholder="Search codes…"
      emptyText="No codes found."
      loadingText="Searching…"
      disabled={disabled}
    />
  );

  return (
    <div className="flex w-full max-w-md flex-col gap-4">
      <Field label="CPA code" htmlFor="cpa" className="w-72">
        {picker()}
      </Field>
      <Text className="text-muted-foreground">
        Idle, then type under {MIN_CHARS} chars (prompt), 2+ chars (loading → rich rows or empty),
        and pick one (selected). Try “xyz” for the empty state.
      </Text>
      <Field label="CPA code (disabled)" htmlFor="cpa-disabled" className="w-72">
        {picker(true)}
      </Field>
    </div>
  );
}

/* ---------------------------------------------- section: EntityCombobox */

type DemoContact = { id: string; name: string; reg: string; email?: string };

const CRM_CONTACTS: DemoContact[] = [
  { id: "c1", name: "Triiberg AS", reg: "10000001", email: "info@triiberg.ee" },
  { id: "c2", name: "Põhjala Logistika AS", reg: "10000002", email: "logistika@pohjala.ee" },
  { id: "c3", name: "Sinilill Kohvik OÜ", reg: "10000003" },
];

const REGISTRY_ORGS: DemoContact[] = [
  { id: "r1", name: "Saaremaa Vill OÜ", reg: "16543210", email: "Kuressaare, Saare maakond" },
  { id: "r2", name: "Sakala Puit AS", reg: "12345678", email: "Viljandi, Viljandi maakond" },
];

function EntityComboboxDemo() {
  const [query, setQuery] = useState("");
  const [items, setItems] = useState<EntityComboboxItem[]>([]);
  const [registry, setRegistry] = useState<EntityComboboxItem[]>([]);
  const [registryLoading, setRegistryLoading] = useState(false);
  const [picked, setPicked] = useState<string>();

  const toItem = (c: DemoContact): EntityComboboxItem => ({
    key: c.id, title: c.name, code: c.reg, description: c.email,
  });

  return (
    <div className="flex w-full max-w-md flex-col gap-4">
      <Field label="Customer" htmlFor="entity-customer" className="w-80">
        <EntityCombobox
          id="entity-customer"
          query={query}
          onQueryChange={(q) => {
            setQuery(q);
            setPicked(undefined);
            if (!q.trim()) { setItems([]); setRegistry([]); }
          }}
          onSearch={(q) => {
            // Fake CRM search; registry fallback kicks in on zero hits (try "saa").
            const hits = CRM_CONTACTS.filter((c) =>
              c.name.toLowerCase().includes(q.toLowerCase())
            ).map(toItem);
            setItems(hits);
            if (hits.length === 0 && q.trim().length >= 2) {
              setRegistryLoading(true);
              setTimeout(() => {
                setRegistry(
                  REGISTRY_ORGS.filter((o) =>
                    o.name.toLowerCase().includes(q.toLowerCase())
                  ).map(toItem)
                );
                setRegistryLoading(false);
              }, 600);
            } else {
              setRegistry([]);
            }
          }}
          items={items}
          onPick={(item) => { setQuery(item.title); setItems([]); setPicked(item.title); }}
          fallbackItems={registry}
          fallbackLabel="Business Registry"
          fallbackLoading={registryLoading}
          fallbackLoadingText="Searching business registry…"
          onFallbackPick={(item) => {
            setQuery(item.title); setRegistry([]); setPicked(`${item.title} (imported)`);
          }}
        />
      </Field>
      <Text className="text-muted-foreground">
        Type “tri” for CRM hits (SELECT); “saa” for the registry fallback (IMPORT).
        {picked ? ` Picked: ${picked}` : ""}
      </Text>
    </div>
  );
}

/* ----------------------------------------------- section: OrgSwitcher */

const MANY_ORGS: OrgSwitcherOrg[] = [
  "Triiberg AS", "Foam Labs OÜ", "Northwind OÜ", "Põhjala Logistika AS",
  "Sinilill Kohvik OÜ", "Estkapital Invest AS", "Kalev & Pojad OÜ", "100 Meedia Brändi OÜ",
  "Kamarajura OÜ", "Läänemere Kalandus AS", "Tartu Teraviljasalv OÜ", "Vana-Kalamaja Kinnisvara OÜ",
  "Saaremaa Sadamad AS", "Nõmme Aiand OÜ", "Rakvere Rehvikeskus OÜ", "Viru Veod AS",
  "Pärnu Puhkemajad OÜ", "Hiiumaa Käsitöö OÜ", "Mustamäe Meistrid OÜ", "Kadrioru Konsultatsioonid OÜ",
].map((name, i) => ({ id: String(i + 1), name, slug: name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "") }));

const FEW_ORGS = MANY_ORGS.slice(0, 3);

// Returns the element itself (not a wrapper component) so PopoverTrigger's `asChild`
// props (onClick, ref, aria) land on the Button.
function orgTrigger(org: OrgSwitcherOrg) {
  return (
    <Button variant="ghost" className="w-56 justify-start px-2">
      <Avatar name={org.name} colorKey={org.slug} size={24} />
      <span className="min-w-0 flex-1 truncate text-left">{org.name}</span>
      <ChevronsUpDown className="text-muted-foreground" />
    </Button>
  );
}

function OrgSwitcherDemo() {
  const [manyCurrent, setManyCurrent] = useState(MANY_ORGS[0]);
  const [fewCurrent, setFewCurrent] = useState(FEW_ORGS[0]);
  const [lazyOrgs, setLazyOrgs] = useState<OrgSwitcherOrg[]>([]);
  const [lazyLoading, setLazyLoading] = useState(false);
  const [lazyCurrent, setLazyCurrent] = useState(MANY_ORGS[0]);
  const lazyTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(lazyTimer.current), []);
  return (
    <div className="flex flex-wrap gap-8">
      <Field
        label="Many orgs"
        description="≥ 8 orgs shows type-to-filter search; current org is checked. Pass orgHref and every row also gets an open-in-a-new-tab link."
      >
        <OrgSwitcher
          orgs={MANY_ORGS}
          currentSlug={manyCurrent.slug}
          onSelect={setManyCurrent}
          orgHref={(o) => `#${o.slug}`}
        >
          {orgTrigger(manyCurrent)}
        </OrgSwitcher>
      </Field>
      <Field label="Few orgs" description="Below the threshold the search input is hidden.">
        <OrgSwitcher orgs={FEW_ORGS} currentSlug={fewCurrent.slug} onSelect={setFewCurrent}>
          {orgTrigger(fewCurrent)}
        </OrgSwitcher>
      </Field>
      <Field
        label="With actions"
        description="actions adds rows under the list, below a divider: they stay put while the list scrolls and the search does not filter them. destructive draws one red."
      >
        <OrgSwitcher
          orgs={MANY_ORGS}
          currentSlug={manyCurrent.slug}
          onSelect={setManyCurrent}
          orgHref={(o) => `#${o.slug}`}
          actions={[
            { id: "add", label: "Add a new company", icon: <Plus />, onSelect: () => {} },
            { id: "logout", label: "Log out", icon: <LogOut />, destructive: true, onSelect: () => {} },
          ]}
        >
          {orgTrigger(manyCurrent)}
        </OrgSwitcher>
      </Field>
      <Field label="Lazy list" description="onOpen + loading — list fetched when the popover opens.">
        <OrgSwitcher
          orgs={lazyOrgs}
          currentSlug={lazyCurrent.slug}
          onSelect={setLazyCurrent}
          loading={lazyLoading}
          onOpen={() => {
            if (lazyOrgs.length) return;
            setLazyLoading(true);
            lazyTimer.current = setTimeout(() => { setLazyOrgs(MANY_ORGS); setLazyLoading(false); }, 800);
          }}
        >
          {orgTrigger(lazyCurrent)}
        </OrgSwitcher>
      </Field>
    </div>
  );
}

/* ------------------------------------- section: Org identity (colour + tag) */

/* The problem this solves: 17 companies were migrated from Merit and one of them
 * was copied again, so the switcher shows PAIRS of rows with the same company
 * name: one live, one archive, nothing in the row saying which. Colour alone
 * only says "these two differ"; the short tag is what answers the question, so
 * the two ship together. Both live on the organisation (shared, not per user)
 * and both default to empty, which is what makes this safe to roll out: an
 * organisation nobody marks renders exactly as it does today, from the hash. */

interface OrgMark { color: AvatarColor | null; tag: string }

const IDENTITY_ORGS: OrgSwitcherOrg[] = [
  { id: "1", name: "BlueHat OÜ", slug: "bluehat-ou" },
  { id: "2", name: "BlueHat OÜ", slug: "bluehat-ou-2" },
  { id: "3", name: "Initium Novum OÜ", slug: "initium-novum-ou" },
  { id: "4", name: "Initium Novum OÜ", slug: "initium-novum-ou-2" },
  { id: "5", name: "Põhjala Logistika AS", slug: "pohjala-logistika-as" },
  { id: "6", name: "Sinilill Kohvik OÜ", slug: "sinilill-kohvik-ou" },
];

/* Only the migrated pairs are marked. The last two rows stay untouched on
 * purpose, since they are every other tenant on the platform. */
const INITIAL_MARKS: Record<string, OrgMark> = {
  "bluehat-ou": { color: "amber", tag: "MERIT" },
  "bluehat-ou-2": { color: "green", tag: "LIVE" },
  "initium-novum-ou": { color: "amber", tag: "ARHIIV" },
  "initium-novum-ou-2": { color: "green", tag: "2026" },
};

const TAG_RULER = ["LIVE", "ARHIIV", "MERIT 24", "AJALUGU 2024"];

const NO_MARK: OrgMark = { color: null, tag: "" };

function OrgIdentityDemo() {
  const [marks, setMarks] = useState<Record<string, OrgMark>>(INITIAL_MARKS);
  const [editing, setEditing] = useState(IDENTITY_ORGS[0]);
  const [current, setCurrent] = useState(IDENTITY_ORGS[0]);
  const [marked, setMarked] = useState(true);

  const orgs = IDENTITY_ORGS.map((o) => {
    const m = marked ? marks[o.slug] : undefined;
    return { ...o, color: m?.color ?? null, tag: m?.tag ?? "" };
  });
  const shown = (slug: string) => orgs.find((o) => o.slug === slug)!;
  const mark = marks[editing.slug] ?? NO_MARK;
  const setMark = (next: Partial<OrgMark>) =>
    setMarks((prev) => ({ ...prev, [editing.slug]: { ...(prev[editing.slug] ?? NO_MARK), ...next } }));

  return (
    <Stack gap={6} className="w-full">
      <Row gap={3} align="center">
        <Switch id="org-marks-on" checked={marked} onCheckedChange={setMarked} />
        <Label htmlFor="org-marks-on">Show the marks</Label>
        <Text size="sm" tone="muted">
          Off is today: every circle hashed from the slug, the two BlueHat rows indistinguishable.
        </Text>
      </Row>

      <Row gap={8} wrap align="start">
        <Field
          label="Switcher"
          description="Open it: the tag is searchable, so typing “arhiiv” filters to the migrated set, and each row opens in a new tab without switching this one."
        >
          <OrgSwitcher
            orgs={orgs}
            currentSlug={current.slug}
            onSelect={(o) => setCurrent(o)}
            searchThreshold={4}
            orgHref={(o) => `#${o.slug}`}
          >
            <Button variant="ghost" className="w-64 justify-start px-2">
              <Avatar name={current.name} colorKey={current.slug} color={shown(current.slug).color} size={24} />
              <span className="min-w-0 flex-1 truncate text-left">{current.name}</span>
              {shown(current.slug).tag && (
                <OrgTag color={shown(current.slug).color} colorKey={current.slug} name={current.name}>
                  {shown(current.slug).tag}
                </OrgTag>
              )}
              <ChevronsUpDown className="text-muted-foreground" />
            </Button>
          </OrgSwitcher>
        </Field>

        <Field label="Sidebar brand" description="What the app shell shows once the org is marked.">
          <div className="w-64 rounded-md border border-border bg-card">
            <div className="flex w-full items-center gap-2 overflow-hidden px-4 py-3.5">
              <Avatar name={current.name} colorKey={current.slug} color={shown(current.slug).color} size={28} className="shrink-0" />
              <div className="min-w-0 flex-1 text-left">
                <div className="flex min-w-0 items-center gap-1.5">
                  <Text as="span" size="sm" weight="semibold" className="min-w-0 truncate leading-tight">{current.name}</Text>
                  {shown(current.slug).tag && (
                    <OrgTag color={shown(current.slug).color} colorKey={current.slug} name={current.name}>
                      {shown(current.slug).tag}
                    </OrgTag>
                  )}
                </div>
                <Text as="span" size="xs" tone="muted" className="block truncate">12 400 tokens</Text>
              </div>
            </div>
          </div>
        </Field>
      </Row>

      <Separator />

      <Stack gap={3}>
        <Text weight="semibold">Post-login company list, where the marking actually happens</Text>
        <Text size="sm" tone="muted">
          Click a card to edit it. This is the one screen that shows all companies at once, so the
          pass over the migrated set is done here.
        </Text>
        <Row gap={3} wrap>
          {orgs.map((org) => (
            <Card
              key={org.id}
              className={cn("transition-colors", org.slug === editing.slug && "border-primary")}
            >
              <CardContent className="p-3">
                <Row gap={3} align="center">
                  <Button
                    variant="ghost"
                    size="lg"
                    className="h-auto justify-start gap-3 px-2 py-1"
                    onClick={() => setEditing(org)}
                  >
                    <Avatar name={org.name} colorKey={org.slug} color={org.color} size={40} />
                    <Stack gap={1} className="items-start">
                      <Text weight="semibold">{org.name}</Text>
                      {org.tag ? (
                        <OrgTag color={org.color} colorKey={org.slug} name={org.name}>{org.tag}</OrgTag>
                      ) : (
                        <Text size="xs" tone="muted">no mark</Text>
                      )}
                    </Stack>
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon-xs"
                    aria-label="Open in a new tab"
                    onClick={() => toast(`Would open /app/${org.slug}/manage-organization/list`)}
                  >
                    <ExternalLink />
                  </Button>
                </Row>
              </CardContent>
            </Card>
          ))}
        </Row>
      </Stack>

      <Row gap={6} wrap align="start">
        <Field
          label={`Colour: ${editing.name}`}
          description="Eleven palette names, never a free hex. “Automatic” clears the choice and goes back to the hash."
        >
          <AvatarColorPicker
            value={mark.color}
            onChange={(color) => setMark({ color })}
            name={editing.name}
            colorKey={editing.slug}
          />
        </Field>
        <Field label="Tag" htmlFor="org-tag" description="Max 8 characters, see the ruler below.">
          <Input
            id="org-tag"
            className="w-40"
            maxLength={8}
            value={mark.tag}
            placeholder="ARHIIV"
            onChange={(e) => setMark({ tag: e.target.value })}
          />
        </Field>
      </Row>

      <Separator />

      <Stack gap={2}>
        <Text weight="semibold">Why the pill is filled, not stroked</Text>
        <Text size="sm" tone="muted">
          The same row both ways. An outline pill reads as an afterthought when you are scanning 17
          rows for one company; filling it in the org's own hue makes the circle and the mark read
          as a single thing rather than two.
        </Text>
        <div className="w-64 rounded-md border border-border p-1">
          <div className="flex items-center gap-2 rounded-sm px-2 py-1.5 text-sm">
            <Avatar name="Initium Novum OÜ" colorKey="initium-novum-ou" color="amber" size={20} />
            <span className="min-w-0 flex-1 truncate">Initium Novum OÜ</span>
            <Badge variant="outline" size="sm" className="shrink-0 uppercase tracking-wide">ARHIIV</Badge>
          </div>
          <div className="flex items-center gap-2 rounded-sm px-2 py-1.5 text-sm">
            <Avatar name="Initium Novum OÜ" colorKey="initium-novum-ou" color="amber" size={20} />
            <span className="min-w-0 flex-1 truncate">Initium Novum OÜ</span>
            <OrgTag color="amber" colorKey="initium-novum-ou" name="Initium Novum OÜ">ARHIIV</OrgTag>
          </div>
        </div>
      </Stack>

      <Stack gap={2}>
        <Text weight="semibold">How long can a tag be?</Text>
        <Text size="sm" tone="muted">
          A 20px switcher row at the narrowest panel width. 8 characters is the last one that
          leaves the company name readable.
        </Text>
        <div className="w-64 rounded-md border border-border p-1">
          {TAG_RULER.map((tag) => (
            <div key={tag} className="flex items-center gap-2 rounded-sm px-2 py-1.5 text-sm">
              <Avatar name="Initium Novum OÜ" colorKey="initium-novum-ou" color="amber" size={20} />
              <span className="min-w-0 flex-1 truncate">Initium Novum OÜ</span>
              <OrgTag color="amber" colorKey="initium-novum-ou" name="Initium Novum OÜ">{tag}</OrgTag>
            </div>
          ))}
        </div>
        <Text size="xs" tone="muted">{TAG_RULER.map((t) => `${t} (${t.length})`).join(" · ")}</Text>
      </Stack>
    </Stack>
  );
}

/* ----------------------------------------------- section: SimpleSelect */

function SimpleSelectDemo() {
  const [projectType, setProjectType] = useState("");
  return (
    <Field
      label={`Project type (SimpleSelect)${projectType === "" ? " — empty" : ""}`}
      htmlFor="ptype"
      className="w-64"
    >
      <SimpleSelect
        id="ptype"
        value={projectType}
        onChange={setProjectType}
        options={[
          { value: "fixed", label: "Fixed price" },
          { value: "hourly", label: "Hourly" },
          { value: "retainer", label: "Retainer" },
        ]}
        placeholder="Pick a type…"
        noneLabel="— None —"
      />
    </Field>
  );
}

/* ------------------------------------- section: Dashboard primitives */

function DashboardPrimitivesDemo() {
  return (
    <Stack gap={5} className="w-full max-w-2xl">
      <div className="flex w-full gap-4">
        <StatTile label="Käive 2026" value="21 600 €" sub="kalendriaasta algusest (jaan–sept)" />
        <StatTile label="Kasum 2026" value="12 400 €" sub="majandusaasta algusest" />
        <StatTile label="Raha kontodel täna" value="1 705,77 €" sub="LHV …2815 · hinnang" />
      </div>
      <Stack gap={2} className="max-w-md">
        <CountRow title="Kinnitamata ostuarved" subtitle="2 ootab üle 3 päeva" count={3} tone="warning" onClick={() => toast("CountRow click")} />
        <CountRow title="Sidumata pangaread" subtitle="2 ettepanekuga, 0 ilma" count={2} onClick={() => toast("CountRow click")} />
        <CountRow title="Maksmata ostuarved" subtitle="kõik makstud" count={0} onClick={() => toast("CountRow click")} />
      </Stack>
      <Stack gap={3} className="max-w-md">
        <DeadlineItem
          month="OKT" day="10" title="TSD september"
          description="Maksid 20.09 dividende 2 250 €: lisa 7 ja tulumaks 634,62 €. Oto on deklaratsiooni ette valmistanud."
          action={<Button variant="link" size="sm" className="h-auto p-0">Vaata ja esita</Button>}
        />
        <DeadlineItem
          month="OKT" day="20" title="KMD september"
          description="Tasumisele umbes 540 €. Lõplik summa selgub pärast 3 ostuarve kinnitamist."
        />
      </Stack>
      <Stack gap={2} className="max-w-md">
        <Meter value={1} label="Dividendid ja tulumaks" valueLabel="2 884 €" />
        <Meter value={0.38} label="Käibemaks" valueLabel="1 094 €" />
        <Meter value={0.12} label="Tegevuskulud" valueLabel="341 €" />
        <Meter value={0.62} />
      </Stack>
      <Text size="xs" tone="muted" className="w-full">
        Dashboard primitives (doc: 08-ui-components/dashboard-primitives.md). Figures render
        light-weight (not mono); CountRow is a button; Meter without labels renders just the track.
      </Text>
    </Stack>
  );
}

/* --------------------------------------------------- section: StepCard */

function StepCardDemo() {
  const [step, setStep] = useState(1);
  return (
    <Stack gap={3} className="w-full max-w-xl">
      <StepCard
        step={1}
        title="Payment details"
        subtitle="Date, amount and direction."
        summary={step > 1 ? "2026-06-11 · €1,240.00 · outgoing" : undefined}
        open={step === 1}
        onOpen={() => setStep(1)}
        completed={step > 1}
      >
        <Stack gap={3}>
          <Text tone="muted">Step 1 form goes here…</Text>
          <Button onClick={() => setStep(2)} className="self-start">Continue</Button>
        </Stack>
      </StepCard>
      <StepCard
        step={2}
        title="Match invoices"
        subtitle="Pick the open invoices this payment covers."
        summary={step > 2 ? "2 invoices · fully allocated" : undefined}
        open={step === 2}
        onOpen={() => setStep(2)}
        completed={step > 2}
        disabled={step < 2}
      >
        <Stack gap={3}>
          <Text tone="muted">Step 2 content…</Text>
          <Button onClick={() => setStep(3)} className="self-start">Continue</Button>
        </Stack>
      </StepCard>
      <StepCard
        step={3}
        title="Confirm"
        open={step === 3}
        onOpen={() => setStep(3)}
        disabled={step < 3}
      >
        <Stack gap={3}>
          <Text tone="muted">Review and confirm.</Text>
          <Button onClick={() => setStep(1)} className="self-start">Restart demo</Button>
        </Stack>
      </StepCard>
    </Stack>
  );
}

/* ---------------------------------------------- section: StatementTable */

const STATEMENT_ROWS: StatementRow[] = [
  { type: "header", label: "ASSETS" },
  { type: "header", label: "Current assets", indent: 1 },
  { type: "line", label: "Cash and cash equivalents", indent: 2, values: [125000, 98000] },
  { type: "line", label: "Receivables", indent: 2, values: [40250, 35900] },
  { type: "line", label: "Inventory", indent: 2, values: [0, 12000] },
  { type: "total", label: "Total current assets", indent: 1, values: [165250, 145900] },
  { type: "header", label: "Fixed assets", indent: 1 },
  { type: "line", label: "Property, plant and equipment", indent: 2, values: [89000, 95000] },
  { type: "total", label: "Total fixed assets", indent: 1, values: [89000, 95000] },
  { type: "total", label: "TOTAL ASSETS", values: [254250, 240900] },
];

function StatementTableDemo() {
  return (
    <div className="w-full max-w-2xl">
      <StatementTable
        rows={STATEMENT_ROWS}
        labelHeader="Item"
        valueHeaders={["31.12.2026", "31.12.2025"]}
      />
    </div>
  );
}

/* -------------------------------------------------------- section: Chart */

// Monthly revenue in euros — realistic shape (Estonian retail/services
// seasonality: a summer dip, a year-end push), not a random/stock demo.
const REVENUE_DATA = [
  { month: "Jaan", revenue: 18400, expenses: 12100 },
  { month: "Veebr", revenue: 19850, expenses: 12800 },
  { month: "Märts", revenue: 24200, expenses: 14300 },
  { month: "Apr", revenue: 26100, expenses: 15200 },
  { month: "Mai", revenue: 25300, expenses: 14900 },
  { month: "Juuni", revenue: 21700, expenses: 13600 },
  { month: "Juuli", revenue: 17900, expenses: 12400 },
  { month: "Aug", revenue: 19200, expenses: 12700 },
  { month: "Sept", revenue: 27400, expenses: 15800 },
  { month: "Okt", revenue: 29600, expenses: 16400 },
  { month: "Nov", revenue: 31200, expenses: 17100 },
  { month: "Dets", revenue: 34800, expenses: 18500 },
] satisfies { month: string; revenue: number; expenses: number }[];

const REVENUE_CHART_CONFIG = {
  revenue: { label: "Müügitulu", color: "var(--chart-1)" },
  expenses: { label: "Kulud", color: "var(--chart-4)" },
} satisfies ChartConfig;

// Quarterly aggregation of REVENUE_DATA — grouped bars compare series per
// category; do NOT stack unless the parts genuinely sum to a meaningful whole.
const QUARTER_DATA = [
  { quarter: "Q1", revenue: 62450, expenses: 39200 },
  { quarter: "Q2", revenue: 73100, expenses: 43700 },
  { quarter: "Q3", revenue: 64500, expenses: 40900 },
  { quarter: "Q4", revenue: 95600, expenses: 52000 },
];

// Revenue by activity — long Estonian labels are the horizontal bar's reason
// to exist: the label column gets real width instead of overlapping x ticks.
const ACTIVITY_DATA = [
  { activity: "Ehitusmaterjalide hulgimüük", revenue: 84000 },
  { activity: "Raamatupidamisteenused", revenue: 42000 },
  { activity: "IT-konsultatsioonid", revenue: 39000 },
  { activity: "Kinnisvara üürileandmine", revenue: 27500 },
  { activity: "Koolitused", revenue: 12800 },
];

// Pie/radial color per SLICE (each row is an identity), not per series —
// bake `fill` into the data and key the config by row name so
// ChartTooltipContent/ChartLegendContent resolve labels via nameKey="name".
// Keep slices ≤5: the palette has 5 fixed hues and cycling would repeat a
// hue on adjacent slices.
const ACTIVITY_SHARE = ACTIVITY_DATA.map((d, i) => ({
  name: d.activity,
  value: d.revenue,
  fill: `var(--chart-${i + 1})`,
}));
const ACTIVITY_SHARE_CONFIG = Object.fromEntries(
  ACTIVITY_SHARE.map((r) => [r.name, { label: r.name }]),
) satisfies ChartConfig;

// Cost structure across categories, two years side by side — the radar's
// niche: comparing 2+ entities across 3+ shared dimensions.
const COST_STRUCTURE = [
  { category: "Palgad", y2025: 96000, y2026: 104000 },
  { category: "Rent", y2025: 24000, y2026: 26400 },
  { category: "IT", y2025: 11200, y2026: 16800 },
  { category: "Turundus", y2025: 8600, y2026: 12400 },
  { category: "Muu", y2025: 14100, y2026: 12900 },
];
const COST_STRUCTURE_CONFIG = {
  y2025: { label: "2025", color: "var(--chart-2)" },
  y2026: { label: "2026", color: "var(--chart-1)" },
} satisfies ChartConfig;

function ChartDemo() {
  return (
    <div className="flex w-full max-w-2xl flex-col gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Kuine müügitulu</CardTitle>
          <CardDescription>Jaanuar – detsember 2026</CardDescription>
        </CardHeader>
        <CardContent>
          <ChartContainer config={REVENUE_CHART_CONFIG} className="aspect-auto h-72 w-full">
            <RAreaChart data={REVENUE_DATA} margin={{ left: 4, right: 4 }}>
              <defs>
                <linearGradient id="fillRevenue" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="var(--color-revenue)" stopOpacity={0.35} />
                  <stop offset="95%" stopColor="var(--color-revenue)" stopOpacity={0.02} />
                </linearGradient>
                <linearGradient id="fillExpenses" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="var(--color-expenses)" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="var(--color-expenses)" stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid vertical={false} strokeDasharray="3 3" />
              <XAxis dataKey="month" tickLine={false} axisLine={false} tickMargin={8} />
              <YAxis
                tickLine={false}
                axisLine={false}
                tickMargin={8}
                width={48}
                tickFormatter={(v: number) => `€${Math.round(v / 1000)}k`}
              />
              <ChartTooltip
                content={
                  <ChartTooltipContent
                    formatter={(value, name) => (
                      <div className="flex w-full items-center justify-between gap-4">
                        <span className="text-muted-foreground">
                          {REVENUE_CHART_CONFIG[name as keyof typeof REVENUE_CHART_CONFIG]?.label ?? name}
                        </span>
                        <span className="font-mono font-medium tabular-nums text-foreground">
                          €{Number(value).toLocaleString()}
                        </span>
                      </div>
                    )}
                  />
                }
              />
              <Area
                dataKey="expenses"
                type="monotone"
                fill="url(#fillExpenses)"
                stroke="var(--color-expenses)"
                strokeWidth={2}
                stackId="a"
              />
              <Area
                dataKey="revenue"
                type="monotone"
                fill="url(#fillRevenue)"
                stroke="var(--color-revenue)"
                strokeWidth={2}
                stackId="b"
              />
              <ChartLegend content={<ChartLegendContent />} />
            </RAreaChart>
          </ChartContainer>
        </CardContent>
      </Card>
      <Text size="xs" tone="muted">
        ↑ `ChartContainer` + `ChartTooltip`/`ChartLegend` around Recharts — series colors come
        from `ChartConfig` (`--chart-1`…`--chart-5` tokens), so light/dark just work.
      </Text>

      <Card>
        <CardHeader>
          <CardTitle>Kvartali tulud ja kulud</CardTitle>
          <CardDescription>Grouped bars — compare series per category</CardDescription>
        </CardHeader>
        <CardContent>
          <ChartContainer config={REVENUE_CHART_CONFIG} className="aspect-auto h-64 w-full">
            <RBarChart data={QUARTER_DATA} margin={{ left: 4, right: 4 }}>
              <CartesianGrid vertical={false} strokeDasharray="3 3" />
              <XAxis dataKey="quarter" tickLine={false} axisLine={false} tickMargin={8} />
              <YAxis
                tickLine={false}
                axisLine={false}
                tickMargin={8}
                width={48}
                tickFormatter={(v: number) => `€${Math.round(v / 1000)}k`}
              />
              <ChartTooltip content={<ChartTooltipContent />} />
              <Bar dataKey="revenue" fill="var(--color-revenue)" radius={[4, 4, 0, 0]} />
              <Bar dataKey="expenses" fill="var(--color-expenses)" radius={[4, 4, 0, 0]} />
              <ChartLegend content={<ChartLegendContent />} />
            </RBarChart>
          </ChartContainer>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Müügitulu tegevusalade lõikes</CardTitle>
          <CardDescription>Horizontal bars — long labels stay readable</CardDescription>
        </CardHeader>
        <CardContent>
          <ChartContainer
            config={{ revenue: { label: "Müügitulu", color: "var(--chart-1)" } }}
            className="aspect-auto w-full"
            style={{ height: ACTIVITY_DATA.length * 40 }}
          >
            <RBarChart data={ACTIVITY_DATA} layout="vertical" margin={{ left: 4, right: 4 }}>
              <CartesianGrid horizontal={false} strokeDasharray="3 3" />
              <XAxis
                type="number"
                tickLine={false}
                axisLine={false}
                tickMargin={8}
                tickFormatter={(v: number) => `€${Math.round(v / 1000)}k`}
              />
              {/* layout="vertical" flips the axes: XAxis must be type="number",
                  YAxis type="category" — and the YAxis needs an explicit width
                  or long labels truncate at the default 60px. */}
              <YAxis
                type="category"
                dataKey="activity"
                tickLine={false}
                axisLine={false}
                tickMargin={8}
                width={170}
              />
              <ChartTooltip content={<ChartTooltipContent />} />
              <Bar dataKey="revenue" fill="var(--color-revenue)" radius={[0, 4, 4, 0]} />
            </RBarChart>
          </ChartContainer>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Tulude jaotus</CardTitle>
          <CardDescription>Donut — per-slice colors, nameKey wiring</CardDescription>
        </CardHeader>
        <CardContent>
          <ChartContainer config={ACTIVITY_SHARE_CONFIG} className="aspect-auto h-64 w-full">
            <RPieChart>
              <ChartTooltip content={<ChartTooltipContent nameKey="name" hideLabel />} />
              {/* stroke = surface color → a 2px gap separating the slices.
                  isAnimationActive off: recharts 3.9's polar mount animation
                  can stall at scale 0, leaving the marks invisible — applies
                  to Pie, Radar and RadialBar alike. */}
              <Pie
                data={ACTIVITY_SHARE}
                dataKey="value"
                nameKey="name"
                innerRadius={55}
                stroke="var(--background)"
                strokeWidth={2}
                isAnimationActive={false}
              />
              <ChartLegend content={<ChartLegendContent nameKey="name" />} />
            </RPieChart>
          </ChartContainer>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Kulude struktuur, 2025 vs 2026</CardTitle>
          <CardDescription>Radar — 2+ entities across 3+ shared dimensions</CardDescription>
        </CardHeader>
        <CardContent>
          <ChartContainer config={COST_STRUCTURE_CONFIG} className="aspect-auto h-64 w-full">
            <RRadarChart data={COST_STRUCTURE}>
              <PolarGrid />
              <PolarAngleAxis dataKey="category" />
              {/* invisible, but required: without a radius axis recharts v3
                  collapses the value scale and polygons render sub-pixel */}
              <PolarRadiusAxis tick={false} axisLine={false} />
              <ChartTooltip content={<ChartTooltipContent />} />
              <RRadar
                dataKey="y2025"
                stroke="var(--color-y2025)"
                strokeWidth={2}
                fill="var(--color-y2025)"
                fillOpacity={0.25}
                isAnimationActive={false}
              />
              <RRadar
                dataKey="y2026"
                stroke="var(--color-y2026)"
                strokeWidth={2}
                fill="var(--color-y2026)"
                fillOpacity={0.25}
                isAnimationActive={false}
              />
              <ChartLegend content={<ChartLegendContent />} />
            </RRadarChart>
          </ChartContainer>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Tulude jaotus rõngastena</CardTitle>
          <CardDescription>Radial bars — same per-slice wiring as the donut</CardDescription>
        </CardHeader>
        <CardContent>
          <ChartContainer config={ACTIVITY_SHARE_CONFIG} className="aspect-auto h-64 w-full">
            <RRadialBarChart
              data={ACTIVITY_SHARE}
              innerRadius={30}
              outerRadius={110}
              startAngle={90}
              endAngle={-270}
            >
              <ChartTooltip content={<ChartTooltipContent nameKey="name" hideLabel />} />
              <RadialBar dataKey="value" background cornerRadius={4} isAnimationActive={false} />
              <ChartLegend content={<ChartLegendContent nameKey="name" />} />
            </RRadialBarChart>
          </ChartContainer>
        </CardContent>
      </Card>

      <Text size="xs" tone="muted">
        ↑ Same wrappers, five more Recharts compositions. Pie/radial color per SLICE (config
        keyed by row name, `nameKey="name"` on tooltip + legend, ≤5 slices — hues are never
        cycled); horizontal bars need `layout="vertical"` + typed axes + explicit YAxis width;
        radar needs a hidden `PolarRadiusAxis`. Polar marks (Pie/Radar/RadialBar) render with
        `isAnimationActive={false}` — recharts 3.9's mount animation can stall at scale 0 and
        leave them invisible.
      </Text>
    </div>
  );
}

/* --------------------------------------------------- section: ActionPill */

function ActionPillDemo() {
  const [unpaidOnly, setUnpaidOnly] = useState(false);
  return (
    <div className="flex w-full max-w-xl flex-col gap-4">
      <div className="flex flex-wrap gap-2">
        <ActionPill>Default</ActionPill>
        <ActionPill variant="selected">Selected</ActionPill>
        <ActionPill variant="primary">Primary</ActionPill>
        <ActionPill variant="warning">Warning</ActionPill>
        <ActionPill variant="destructive">Destructive</ActionPill>
        <ActionPill disabled>Disabled</ActionPill>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Text size="xs" tone="muted">Toggle:</Text>
        <ActionPill
          variant={unpaidOnly ? "selected" : "default"}
          onClick={() => setUnpaidOnly((v) => !v)}
        >
          Unpaid only
        </ActionPill>
      </div>
    </div>
  );
}

/* ----------------------------------------------- section: Scrollbars */

const SCROLLBAR_LINES = Array.from(
  { length: 40 },
  (_, i) => `Line ${i + 1}. The thumb shows while this box is hovered or scrolling.`,
);

function ScrollbarsDemo() {
  return (
    <div className="flex w-full max-w-xl flex-col gap-4">
      <Text size="xs" tone="muted">
        Every scrolling box gets the same thin bar from one rule in tokens.css: nothing at rest,
        the thumb while the pointer is over the box or while it scrolls (wheel or keys), and only
        where the content overflows. Nothing to add per component.
      </Text>
      <div className="grid grid-cols-2 gap-4">
        <div className="h-48 overflow-y-auto rounded-md border border-border bg-card p-3">
          {SCROLLBAR_LINES.map((line) => (
            <Text key={line} size="sm">{line}</Text>
          ))}
        </div>
        <div className="h-48 overflow-y-auto rounded-md border border-border bg-card p-3">
          <Text size="sm">Nothing to scroll here, so no bar at all.</Text>
        </div>
      </div>
      <div className="overflow-x-auto rounded-md border border-border bg-card p-3">
        <div className="w-[1400px]">
          <Text size="sm">Horizontal boxes behave the same: hover or scroll sideways to see the thumb.</Text>
        </div>
      </div>
    </div>
  );
}

/* ----------------------------------------------- section: Attachment */

const ATTACHMENT_IMG =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='80' height='80'%3E%3Crect width='80' height='80' fill='%23a78bfa'/%3E%3C/svg%3E";

function AttachmentDemo() {
  return (
    <div className="flex w-full max-w-2xl flex-col gap-6">
      <div className="flex flex-wrap items-start gap-3">
        <Attachment>
          <AttachmentMedia><FileText /></AttachmentMedia>
          <AttachmentContent>
            <AttachmentTitle>invoice-1042.pdf</AttachmentTitle>
            <AttachmentDescription>PDF · 214 KB</AttachmentDescription>
          </AttachmentContent>
          <AttachmentActions>
            <AttachmentAction aria-label="Remove"><X /></AttachmentAction>
          </AttachmentActions>
        </Attachment>
        <Attachment>
          <AttachmentMedia variant="image"><img src={ATTACHMENT_IMG} alt="" /></AttachmentMedia>
          <AttachmentContent>
            <AttachmentTitle>receipt.png</AttachmentTitle>
            <AttachmentDescription>PNG · 1.1 MB</AttachmentDescription>
          </AttachmentContent>
          <AttachmentActions>
            <AttachmentAction aria-label="Download"><Download /></AttachmentAction>
            <AttachmentAction aria-label="Remove"><X /></AttachmentAction>
          </AttachmentActions>
        </Attachment>
      </div>

      <div className="flex flex-wrap items-start gap-3">
        <Attachment state="idle">
          <AttachmentMedia><FileText /></AttachmentMedia>
          <AttachmentContent>
            <AttachmentTitle>Waiting to upload</AttachmentTitle>
            <AttachmentDescription>Idle</AttachmentDescription>
          </AttachmentContent>
        </Attachment>
        <Attachment state="uploading">
          <AttachmentMedia><FileText /></AttachmentMedia>
          <AttachmentContent>
            <AttachmentTitle>bank-statement.csv</AttachmentTitle>
            <AttachmentDescription>Uploading…</AttachmentDescription>
          </AttachmentContent>
        </Attachment>
        <Attachment state="processing">
          <AttachmentMedia><FileText /></AttachmentMedia>
          <AttachmentContent>
            <AttachmentTitle>bank-statement.csv</AttachmentTitle>
            <AttachmentDescription>Processing…</AttachmentDescription>
          </AttachmentContent>
        </Attachment>
        <Attachment state="error">
          <AttachmentMedia><FileText /></AttachmentMedia>
          <AttachmentContent>
            <AttachmentTitle>bank-statement.csv</AttachmentTitle>
            <AttachmentDescription>Upload failed</AttachmentDescription>
          </AttachmentContent>
          <AttachmentActions>
            <AttachmentAction aria-label="Retry"><Download /></AttachmentAction>
          </AttachmentActions>
        </Attachment>
      </div>

      <div className="flex flex-wrap items-start gap-3">
        <Attachment size="sm">
          <AttachmentMedia><ImageIcon /></AttachmentMedia>
          <AttachmentContent>
            <AttachmentTitle>Small</AttachmentTitle>
            <AttachmentDescription>size="sm"</AttachmentDescription>
          </AttachmentContent>
        </Attachment>
        <Attachment size="xs">
          <AttachmentMedia><ImageIcon /></AttachmentMedia>
          <AttachmentContent>
            <AttachmentTitle>Extra small</AttachmentTitle>
            <AttachmentDescription>size="xs"</AttachmentDescription>
          </AttachmentContent>
        </Attachment>
        <Attachment orientation="vertical">
          <AttachmentTrigger aria-label="Open receipt.png" />
          <AttachmentMedia variant="image"><img src={ATTACHMENT_IMG} alt="" /></AttachmentMedia>
          <AttachmentContent>
            <AttachmentTitle>receipt.png</AttachmentTitle>
          </AttachmentContent>
          <AttachmentActions>
            <AttachmentAction aria-label="Remove"><X /></AttachmentAction>
          </AttachmentActions>
        </Attachment>
      </div>

      <div className="w-full">
        <Text size="xs" tone="muted" className="mb-2 block">AttachmentGroup — scrolls horizontally</Text>
        <AttachmentGroup className="max-w-md">
          {["contract.pdf", "invoice-1042.pdf", "logo.png", "terms.docx", "photo.jpg"].map((name) => (
            <Attachment key={name} size="sm">
              <AttachmentMedia><FileText /></AttachmentMedia>
              <AttachmentContent>
                <AttachmentTitle>{name}</AttachmentTitle>
              </AttachmentContent>
            </Attachment>
          ))}
        </AttachmentGroup>
      </div>
    </div>
  );
}

function AttachmentDropzoneDemo() {
  const [files, setFiles] = useState<AttachmentDropzoneFile[]>([]);
  const nextId = useRef(1);

  const handleFilesAdded = (added: File[]) => {
    const withIds: AttachmentDropzoneFile[] = added.map((file) => ({
      id: String(nextId.current++),
      file,
      state: "uploading",
    }));
    setFiles((fs) => [...fs, ...withIds]);
    withIds.forEach((f) => {
      setTimeout(() => {
        setFiles((fs) =>
          fs.map((x) =>
            x.id !== f.id
              ? x
              : /fail/i.test(f.file.name)
                ? { ...x, state: "error", description: "Upload failed — try again" }
                : { ...x, state: "done" }
          )
        );
      }, 1200);
    });
  };

  return (
    <div className="w-full max-w-xl">
      <AttachmentDropzone
        files={files}
        onFilesAdded={handleFilesAdded}
        onRemove={(id) => setFiles((fs) => fs.filter((x) => x.id !== id))}
        accept="image/*,application/pdf,.csv,.docx"
      />
      <Text size="xs" tone="muted" className="mt-2 block">
        Drag a file here, paste an image (⌘V), or click to browse — it "uploads" for 1.2s. Name a
        file with "fail" in it to see the error state.
      </Text>
    </div>
  );
}

/* ---------------------------------------------- section: EditableGrid */

function EditableGridDemo() {
  const [gridCols, setGridCols] = useState<EditableGridColumn[]>([
    { id: "name", name: "Name", dataType: "string" },
    { id: "qty", name: "Qty", dataType: "number" },
    { id: "due", name: "Due", dataType: "date" },
    { id: "done", name: "Done", dataType: "boolean" },
  ]);
  const [gridRows, setGridRows] = useState<EditableGridRow[]>([
    { id: "1", values: { name: "Server rack", qty: "2", due: "2026-07-01", done: "true" } },
    { id: "2", values: { name: "Patch cables", qty: "48", due: "2026-06-20", done: "false" } },
    { id: "3", values: { name: "UPS battery", qty: "1", due: "", done: "" } },
  ]);
  const nextId = useRef(4);

  return (
    <div className="w-full">
      <EditableGrid
        columns={gridCols}
        rows={gridRows}
        onCellChange={(rowId, colId, value) =>
          setGridRows((rs) =>
            rs.map((r) => (r.id === rowId ? { ...r, values: { ...r.values, [colId]: value } } : r))
          )
        }
        onRowAdd={(values) => {
          setGridRows((rs) => [...rs, { id: String(nextId.current++), values }]);
        }}
        onRowDelete={(rowId) => setGridRows((rs) => rs.filter((r) => r.id !== rowId))}
        onColumnAdd={(name, dataType) =>
          setGridCols((cs) => [...cs, { id: `${name}-${Date.now()}`, name, dataType }])
        }
        onColumnDelete={(col) => setGridCols((cs) => cs.filter((c) => c.id !== col.id))}
      />
      <Text size="xs" tone="muted" className="mt-2 block">
        Every cell is a field. Text and numbers commit on Enter or when the cell loses focus, Esc
        restores the saved value; dates and booleans commit on change. “+ Column” adds a typed
        column.
      </Text>
    </div>
  );
}

/* ------------------------------------------- section: Column layout (rows) */

// A rows table the reader arranges: hide and reorder in the menu, drag a header
// edge for width, and useColumnLayout remembers all three in this browser.
const ROW_COLUMNS = [
  { id: "position", label: "#", hideable: false },
  { id: "description", label: "Description", hideable: false },
  { id: "account", label: "Account" },
  { id: "qty", label: "Qty" },
  { id: "price", label: "Price" },
  { id: "net", label: "Net" },
  { id: "vat", label: "VAT" },
  { id: "total", label: "Total" },
  { id: "project", label: "Project" },
];
const ROW_FIGURES = new Set(["qty", "price", "net", "vat", "total"]);
const ROW_DATA: Record<string, string>[] = [
  { position: "1", description: "Office rent, Narva mnt 7, December", account: "4110 Rent", qty: "1", price: "1450.00", net: "1450.00", vat: "348.00", total: "1798.00", project: "Office" },
  { position: "2", description: "Electricity", account: "4120 Utilities", qty: "812", price: "0.14", net: "113.68", vat: "27.28", total: "140.96", project: "Office" },
  { position: "3", description: "Cleaning service, twice a week, including windows on the street side", account: "4130 Maintenance", qty: "8", price: "35.00", net: "280.00", vat: "67.20", total: "347.20", project: "Office" },
];

function ColumnLayoutDemo() {
  const layout = useColumnLayout("demo-rows", {
    order: ROW_COLUMNS.map((c) => c.id),
    hidden: ["project"],
  });
  const visible = layout.order.filter((id) => layout.visibility[id] !== false);
  const label = (id: string) => ROW_COLUMNS.find((c) => c.id === id)?.label;

  return (
    <div className="w-full max-w-4xl">
      <div className="mb-2 flex items-center justify-between">
        <Text size="sm" tone="muted">
          Drag a header edge to move width between two columns; double-click it for automatic widths.
          The description follows the window, the figures keep their width.
        </Text>
        <TableColumnOptions
          iconOnly
          columns={ROW_COLUMNS}
          visibility={layout.visibility}
          onVisibilityChange={layout.setVisibility}
          order={layout.order}
          onOrderChange={layout.setOrder}
          onReset={layout.reset}
          canReset={layout.customized}
        />
      </div>
      <div className="overflow-hidden rounded-lg border border-border">
        <Table
          columns={[...visible, "actions"]}
          columnWidths={layout.widths}
          onColumnWidthsChange={layout.setWidths}
          fixedColumns={{ actions: 60 }}
          elasticColumns={["description"]}
          minColumnWidths={{ description: 120 }}
        >
          <TableHeader>
            <TableRow>
              {visible.map((id) => (
                <TableHead key={id} column={id} className={ROW_FIGURES.has(id) ? "text-right" : undefined}>
                  {label(id)}
                </TableHead>
              ))}
              <TableHead column="actions" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {ROW_DATA.map((row) => (
              <TableRow key={row.position}>
                {visible.map((id) => (
                  <TableCell
                    key={id}
                    className={cn("max-w-72 truncate", ROW_FIGURES.has(id) && "text-right font-mono tabular-nums")}
                  >
                    {row[id]}
                  </TableCell>
                ))}
                <TableCell className="py-0">
                  <Button variant="ghost" size="icon" aria-label="Edit">
                    <Pencil />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}

/* ---------------------------------------------------- section: Line items */

// The cell is the field: Input variant="cell" draws nothing, TableCell editable
// carries hover, focus and invalid. This is the row shape of the invoice
// editor card and the purchase table.
type LineItem = { id: string; description: string; qty: string; price: string; vat: string };
const VAT_RATES = ["24", "9", "0"];

function LineItemsDemo() {
  const [rows, setRows] = useState<LineItem[]>([
    { id: "a", description: "Consulting", qty: "12", price: "90", vat: "24" },
    { id: "b", description: "Setup fee", qty: "0", price: "250", vat: "24" },
    { id: "c", description: "Hosting, October", qty: "1", price: "48", vat: "0" },
  ]);
  const patch = (id: string, p: Partial<LineItem>) =>
    setRows((rs) => rs.map((r) => (r.id === id ? { ...r, ...p } : r)));
  const net = (r: LineItem) => {
    const n = Number(r.qty) * Number(r.price);
    return Number.isFinite(n) ? n.toFixed(2) : "";
  };
  const figure = "h-9 text-right font-mono tabular-nums";

  return (
    <div className="w-full">
      <div className="overflow-x-auto rounded-md border border-border">
        <Table className="table-fixed [&_th]:px-2">
          <TableHeader>
            <TableRow>
              <TableHead className="w-8 text-right">#</TableHead>
              <TableHead>Description</TableHead>
              <TableHead className="w-20 text-right">Qty</TableHead>
              <TableHead className="w-28 text-right">Price</TableHead>
              <TableHead className="w-28 text-right">Net</TableHead>
              <TableHead className="w-20 text-right">VAT %</TableHead>
              <TableHead className="w-12" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((r, i) => {
              const bad = Number(r.qty) === 0;
              return (
                <TableRow key={r.id}>
                  <TableCell className="px-2 py-0 text-right">
                    <Text as="span" size="xs" tone="muted" mono>{i + 1}</Text>
                  </TableCell>
                  <TableCell editable>
                    <div className="flex items-center">
                      <Input variant="cell" aria-label="Description" className="flex-1" value={r.description} onChange={(e) => patch(r.id, { description: e.target.value })} />
                      <Button type="button" size="icon-xs" variant="ghost" className="mr-1 shrink-0 text-muted-foreground opacity-60 group-hover:opacity-100 focus-visible:opacity-100" aria-label="Pick from catalogue" title="Pick from catalogue" onClick={() => toast("Catalogue picker")}>
                        <Package />
                      </Button>
                    </div>
                  </TableCell>
                  <TableCell editable invalid={bad}>
                    <Input variant="cell" aria-label="Quantity" aria-invalid={bad || undefined} inputMode="decimal" className={figure} value={r.qty} onChange={(e) => patch(r.id, { qty: e.target.value })} />
                  </TableCell>
                  <TableCell editable>
                    <Input variant="cell" aria-label="Price" inputMode="decimal" className={figure} value={r.price} onChange={(e) => patch(r.id, { price: e.target.value })} />
                  </TableCell>
                  <TableCell className="px-2 py-0 text-right">
                    <Text as="span" mono tone={bad ? "muted" : "default"}>{net(r)}</Text>
                  </TableCell>
                  <TableCell editable>
                    <Select value={r.vat} onValueChange={(v) => patch(r.id, { vat: v })}>
                      <SelectTrigger variant="cell" aria-label="VAT rate" className="justify-end font-mono tabular-nums">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent align="end">
                        {VAT_RATES.map((v) => (
                          <SelectItem key={v} value={v}><span className="font-mono tabular-nums">{v}%</span></SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </TableCell>
                  <TableCell className="px-1 py-0">
                    <div className="flex justify-end">
                      <Button type="button" size="icon-xs" variant="ghost" aria-label="Remove row" title="Remove row" onClick={() => setRows((rs) => rs.filter((x) => x.id !== r.id))}>
                        <Trash2 />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>
      <Text size="xs" tone="muted" className="mt-2 block">
        Hover a cell for the field background, click into it for the inset ring. A quantity of
        zero marks its cell invalid. The input and the select draw nothing; the cell shows every
        state, including the select being open.
      </Text>
    </div>
  );
}

/* ------------------------------------------------ section: ConfirmDialog */

function ConfirmDialogDemo() {
  const [delOpen, setDelOpen] = useState(false);
  const [publishOpen, setPublishOpen] = useState(false);
  const [last, setLast] = useState<string>();
  const { confirm, dialog } = useConfirm();

  const fakeAsync = () => new Promise<void>((r) => setTimeout(r, 1500));

  return (
    <div className="flex flex-col items-start gap-3">
      <div className="flex flex-wrap items-center gap-3">
        {/* Declarative, destructive */}
        <Button variant="destructive" onClick={() => setDelOpen(true)}>
          <Trash2 /> Delete invoice
        </Button>
        <ConfirmDialog
          open={delOpen}
          variant="destructive"
          title="Delete invoice #1042?"
          description="The invoice will be permanently removed. This cannot be undone."
          confirmLabel="Delete"
          warning="Linked payments will be detached from this invoice."
          onConfirm={() => {
            setLast("Deleted #1042");
            setDelOpen(false);
          }}
          onCancel={() => setDelOpen(false)}
        />

        {/* Declarative, non-destructive + async/busy */}
        <Button variant="secondary" onClick={() => setPublishOpen(true)}>
          Publish report…
        </Button>
        <ConfirmDialog
          open={publishOpen}
          title="Publish report?"
          description="This sends the report to all subscribers. It may take a moment."
          confirmLabel="Publish"
          onConfirm={async () => {
            await fakeAsync(); // spinner shows on the confirm button while pending
            setLast("Report published");
            setPublishOpen(false);
          }}
          onCancel={() => setPublishOpen(false)}
        />

        {/* Imperative hook */}
        <Button
          variant="secondary"
          onClick={async () => {
            const ok = await confirm({
              title: "Archive contract?",
              description: "You can restore it later from the archive.",
              confirmLabel: "Archive",
            });
            setLast(ok ? "Archived (via useConfirm)" : "Cancelled (via useConfirm)");
          }}
        >
          Archive (useConfirm)
        </Button>
        {dialog}
      </div>
      {last ? <Text className="text-muted-foreground">Last action: {last}</Text> : null}
    </div>
  );
}

/* ------------------------------------------------ section: FloatingWindow */

function FloatingWindowDemo() {
  return (
    <div className="flex flex-col items-start gap-3">
      <FloatingWindow>
        <FloatingWindowTrigger asChild>
          <Button>View source document</Button>
        </FloatingWindowTrigger>
        <FloatingWindowContent className="flex h-96 max-w-md flex-col gap-3">
          <FloatingWindowHeader>
            <FloatingWindowTitle>invoice-source.pdf</FloatingWindowTitle>
          </FloatingWindowHeader>
          <div className="flex flex-1 items-center justify-center rounded-md border border-dashed border-border text-sm text-muted-foreground">
            Document preview goes here (e.g. an &lt;iframe&gt;)
          </div>
          <FloatingWindowClose asChild>
            <Button variant="secondary" size="sm" className="self-end">Close</Button>
          </FloatingWindowClose>
        </FloatingWindowContent>
      </FloatingWindow>
      <Text size="xs" tone="muted">
        Drag it aside by the header, resize from the bottom-right corner, and keep editing the
        fields behind it — unlike Dialog, it never traps focus or blocks the page.
      </Text>
    </div>
  );
}

/* --------------------------------------------------- section: DatePicker */

// Suite-wide date/time preference switchers: everything below (pickers, DateCell, the
// plain formatters) re-formats live. Apps get these from the org JWT automatically
// (renewToken cache → setDateTimePrefs(dateTimePrefsFromToken(token))).
function DateTimeLocaleDemo() {
  useDateTimePrefs();
  const prefs = getDateTimePrefs();
  const sample = new Date(2026, 5, 25, 14, 30);
  const set = (patch: Partial<ReturnType<typeof getDateTimePrefs>>) =>
    setDateTimePrefs({ ...prefs, ...patch });
  return (
    <div className="rounded-md border border-border p-4 sm:col-span-2">
      <Row className="mb-3 items-center gap-3" wrap>
        <Text weight="semibold">Date/time prefs</Text>
        <SimpleSelect
          id="dt-locale"
          value={prefs.locale ?? ""}
          onChange={(v) => set({ locale: v || undefined })}
          options={[
            { value: "et-EE", label: "et-EE (Estonian)" },
            { value: "en-GB", label: "en-GB (English)" },
            { value: "lv-LV", label: "lv-LV (Latvian)" },
            { value: "lt-LT", label: "lt-LT (Lithuanian)" },
          ]}
          placeholder="Browser default"
          noneLabel="Browser default"
          className="w-48"
        />
        <SimpleSelect
          id="dt-dateformat"
          value={prefs.dateFormat ?? ""}
          onChange={(v) => set({ dateFormat: (v || undefined) as never })}
          options={DATE_FORMAT_PRESETS.map((p) => ({ value: p, label: p }))}
          placeholder="Date: from locale"
          noneLabel="Date: from locale"
          className="w-44"
        />
        <SimpleSelect
          id="dt-timeformat"
          value={prefs.timeFormat ?? ""}
          onChange={(v) => set({ timeFormat: (v || undefined) as never })}
          options={TIME_FORMAT_PRESETS.map((p) => ({ value: p, label: p }))}
          placeholder="Time: 24h"
          noneLabel="Time: 24h"
          className="w-32"
        />
      </Row>
      <Text size="sm" className="text-muted-foreground">
        formatDate → {formatDate(sample)} · formatDateTime → {formatDateTime(sample)} · formatMonth →{" "}
        {formatMonth(sample)} · DateCell → <DateCell value={sample} variant="datetime" />
      </Text>
    </div>
  );
}

// Built-in ids date themselves; anything else brings its own range.
const DEMO_PERIOD_PRESETS: DateRangePreset[] = [
  { value: "current_month", label: "Current month" },
  { value: "last_month", label: "Last month" },
  { value: "current_quarter", label: "Current quarter" },
  { value: "last_quarter", label: "Last quarter" },
  { value: "current_year", label: "Current year" },
  { value: "last_year", label: "Last year" },
  { value: "last_30_days", label: "Last 30 days" },
  {
    value: "year_to_date",
    label: "Year to date",
    range: (today) => ({
      from: new Date(today.getFullYear(), 0, 1),
      to: new Date(today.getFullYear(), today.getMonth(), today.getDate()),
    }),
  },
];

function DatePickerDemo() {
  const [date, setDate] = useState<Date>();
  const [invoiceDate, setInvoiceDate] = useState<Date | undefined>(new Date(2026, 5, 9));
  const [range, setRange] = useState<DateRange>();
  // A list filter stores the preset itself, so a saved "current month" rolls over.
  const [filterPeriod, setFilterPeriod] = useState<{ range?: DateRange; preset?: string }>({
    preset: "current_month",
  });
  const [period, setPeriod] = useState<Date | undefined>(new Date(2026, 5, 1));
  const [paid, setPaid] = useState<Date>();
  const [fmtDate, setFmtDate] = useState<Date | undefined>(new Date(2026, 5, 9));
  const [filterDate, setFilterDate] = useState<Date | undefined>(new Date(2026, 5, 9));
  const [keepDay, setKeepDay] = useState<Date | undefined>(new Date(2026, 5, 10));
  const [appt, setAppt] = useState<Date | undefined>(new Date(2026, 5, 9, 14, 30));
  const [meeting, setMeeting] = useState<Date>();
  return (
    <div className="grid w-full max-w-2xl gap-4 sm:grid-cols-2">
      <DateTimeLocaleDemo />
      <Field label="Due date" htmlFor="dp-empty" description="Single date, nothing selected.">
        <DatePicker id="dp-empty" value={date} onChange={setDate} placeholder="Pick a date…" />
      </Field>
      <Field label="Invoice date" htmlFor="dp-selected" description="Single date, preselected.">
        <DatePicker id="dp-selected" value={invoiceDate} onChange={setInvoiceDate} />
      </Field>
      <Field label="Report period" htmlFor="dp-range" className="sm:col-span-2" description="Range mode (two months).">
        <DatePicker mode="range" id="dp-range" value={range} onChange={setRange} placeholder="Pick a range…" />
      </Field>
      <Field
        label="Period"
        htmlFor="dp-presets"
        className="sm:col-span-2"
        description={`presets + preset, clearable. Stored: ${
          filterPeriod.preset
            ? `preset "${filterPeriod.preset}"`
            : filterPeriod.range?.from
              ? "a plain range"
              : "nothing (any period)"
        }`}
      >
        <DatePicker
          mode="range"
          id="dp-presets"
          value={filterPeriod.range}
          preset={filterPeriod.preset}
          onChange={(range, preset) => setFilterPeriod({ range, preset })}
          presets={DEMO_PERIOD_PRESETS}
          placeholder="Any period"
          clearable
        />
      </Field>
      <Field label="Birth date" htmlFor="dp-dropdown" description="captionLayout=dropdown — month + year jumping.">
        <DatePicker id="dp-dropdown" value={invoiceDate} onChange={setInvoiceDate} captionLayout="dropdown" />
      </Field>
      <Field label="Payment date" htmlFor="dp-nofuture" description="disabledDates: future dates greyed out.">
        <DatePicker
          id="dp-nofuture"
          value={paid}
          onChange={setPaid}
          disabledDates={{ after: new Date() }}
          placeholder="Pick a past date…"
        />
      </Field>
      <Field label="Custom label" htmlFor="dp-fmt" description="formatDate: weekday + long date.">
        <DatePicker
          id="dp-fmt"
          value={fmtDate}
          onChange={setFmtDate}
          formatDate={(d) =>
            d.toLocaleDateString(undefined, { weekday: "short", day: "numeric", month: "long", year: "numeric" })
          }
        />
      </Field>
      <Field label="Filter by date" htmlFor="dp-clear" description="clearable: ✕ resets to empty.">
        <DatePicker id="dp-clear" value={filterDate} onChange={setFilterDate} clearable />
      </Field>
      <Field label="Keep day on navigate" htmlFor="dp-keep" description="keepDayOnNavigate + dropdown — jump months, keep the day.">
        <DatePicker
          id="dp-keep"
          value={keepDay}
          onChange={setKeepDay}
          captionLayout="dropdown"
          keepDayOnNavigate
        />
      </Field>
      <Field label="Accounting period" htmlFor="mp" description="MonthPicker — picks a whole month.">
        <MonthPicker id="mp" value={period} onChange={setPeriod} minYear={2015} maxYear={2035} />
      </Field>
      <Field label="Disabled" htmlFor="dp-disabled">
        <DatePicker id="dp-disabled" value={invoiceDate} disabled />
      </Field>
      <Field label="Appointment" htmlFor="dt-appt" description="DateTimePicker — date + time, preselected.">
        <DateTimePicker id="dt-appt" value={appt} onChange={setAppt} />
      </Field>
      <Field label="Meeting" htmlFor="dt-meeting" description="DateTimePicker — dropdown nav + 15-min steps.">
        <DateTimePicker
          id="dt-meeting"
          value={meeting}
          onChange={setMeeting}
          captionLayout="dropdown"
          minuteStep={15}
          placeholder="Pick date & time…"
        />
      </Field>
      <div className="sm:col-span-2">
        <Text className="mb-2 text-muted-foreground">Inline calendar (the primitive), dropdown nav:</Text>
        <Calendar
          mode="single"
          captionLayout="dropdown"
          startMonth={new Date(2015, 0)}
          endMonth={new Date(2035, 11)}
          selected={invoiceDate}
          onSelect={setInvoiceDate}
          className="w-fit rounded-md border border-border"
        />
      </div>
    </div>
  );
}

function RadioCardDemo() {
  const [val, setVal] = useState("invoice");
  return (
    <div className="grid w-full max-w-lg gap-3 sm:grid-cols-2">
      <RadioCard selected={val === "invoice"} onClick={() => setVal("invoice")} icon={<Receipt />} title="Invoice" description="A standard sales invoice." />
      <RadioCard selected={val === "offer"} onClick={() => setVal("offer")} icon={<ScrollText />} title="Offer" description="A price quote / proposal." />
    </div>
  );
}

// The Appearance setting's palette choice. Local state only: picking here does not
// change the demo's own theme (the header's theme select does that).
function PalettePickerDemo() {
  const [val, setVal] = useState("default");
  return <PalettePicker options={THEME_OPTIONS} value={val} onValueChange={setVal} aria-label="Palette" className="w-full max-w-3xl" />;
}

/* ------------------------------------------------------- section: Markdown */

// Exercises every element the Markdown component renders with a custom,
// token-styled renderer, plus the GFM features remark-gfm enables
// (tables, strikethrough, task lists, autolinks). Keep this in sync with the
// renderers in src/components/markdown.tsx — it's the visual spec for them.
const SAMPLE_MD = `# Quarterly summary

Revenue is **up 12%** vs. last quarter, driven by the \`Northwind\` and
[Triiberg AS](https://trf.is) accounts — and the figure is no longer
~~provisional~~. Bare URLs autolink too: https://trf.is.

## Headings render at four levels

### Section heading (h3)

#### Sub-section heading (h4)

A plain paragraph with *italic*, **bold**, and \`inline code\` to show the
base text styling and how inline marks inherit the bubble colour.

## Lists

Unordered:

- Two invoices remain *overdue* — see the table below.
- Net-30 terms are now the default for new customers.
- Run \`trf invoices sync\` before closing the books.

Ordered:

1. Reconcile the bank feed.
2. Match open invoices.
3. Lock the period.

Task list (GFM):

- [x] Send reminders for overdue invoices
- [ ] Archive Q2 statements
- [ ] Export VAT report

## Table

| Customer        | Status   | Payable   |
| --------------- | -------- | --------- |
| Triiberg AS     | Paid     | €1,240.00 |
| Northwind OÜ    | Overdue  | €890.00   |
| Foam Labs       | Draft    | €0.00     |

## Blockquote

> Heads up: figures exclude VAT.

---

## Code block

\`\`\`ts
const total = invoices.reduce((sum, i) => sum + i.payable, 0);
\`\`\`

## Image

Same-origin, relative, blob: and data:image/ images load:

![Dot](data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='160' height='40'><rect width='160' height='40' rx='6' fill='orange'/></svg>)

Any other host is shown as a note and never requested (the \`imageHosts\` prop adds hosts):

![Cashflow trend for Q3](https://placehold.co/640x160/orange/white?text=Cashflow+Q3)


## Code blocks

\`\`\`typescript
export async function listTasks(token: string, page = 1): Promise<PaginatedTasks> {
  // Only whitelisted sort keys ever reach the backend.
  const res = await api.get("/v1/tasks?page=" + page, { headers: { Bearer: token } })
  return res.data as PaginatedTasks
}
\`\`\`

\`\`\`go
func (s *GormStore) CountTasksBy(ctx context.Context, groupBy string) (int64, error) {
	col, ok := allowedTaskCountGroupBy[groupBy]
	if !ok {
		return 0, ErrInvalidGroupBy // never interpolate a raw client string
	}
	return s.count(ctx, col)
}
\`\`\`

\`\`\`sql
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_tasks_due_at ON tasks (due_at);
\`\`\`

\`\`\`bash
npm install github:Trivis-AI/trf-ui2#v7.0.54 && npm run build
\`\`\`

An unlabelled fence (no language after the backticks):

\`\`\`
SELECT id, title FROM tasks WHERE completed_at IS NULL ORDER BY due_at;
\`\`\`

A fence tagged with something that is not a language (here the first line of a
Go file landed on the fence). It should still be detected:

\`\`\`package
import (
	"context"
	"encoding/json"
)

// Consumer is the single writer for payments.
type Consumer struct {
	resolver *tenant.Resolver
}
\`\`\`
`;

/* ---------------------------------------------------- section: MultiSelect */

const MS_STATUSES = [
  { value: "waiting", label: "Waiting", group: "open" },
  { value: "in_progress", label: "In progress", group: "open" },
  { value: "testing", label: "Testing", group: "open" },
  { value: "completed", label: "Completed", group: "done" },
  { value: "cancelled", label: "Cancelled", group: "done" },
];

function MultiSelectDemo() {
  // Default: everything that is not terminal. No "Completed" by name, so a
  // renamed or custom terminal status behaves the same.
  const [statuses, setStatuses] = useState(
    MS_STATUSES.filter((s) => s.group === "open").map((s) => s.value)
  );
  const [people, setPeople] = useState<string[]>([]);
  const many = Array.from({ length: 14 }, (_, i) => ({
    value: `u${i}`,
    label: ["Jaak Parik", "Tom Riiberg", "Marta Kask", "Liis Tamm", "Peeter Oja"][i % 5] + ` ${i + 1}`,
  }));

  return (
    <Stack gap={6} className="max-w-xl">
      <Field label="Status" description="Terminal statuses sit below the separator and start unselected.">
        <MultiSelect
          options={MS_STATUSES}
          value={statuses}
          onChange={setStatuses}
          allLabel="All statuses"
          emptyLabel="No statuses"
        />
      </Field>
      <Field label="Responsible" description="Search appears automatically past eight options.">
        <MultiSelect
          options={many}
          value={people}
          onChange={setPeople}
          allLabel="All assignees"
          emptyLabel="Anyone"
        />
      </Field>
      <Text size="xs" tone="muted">
        Selected statuses: {statuses.join(", ") || "(none)"}
      </Text>
    </Stack>
  );
}

/* ---------------------------------------------------------- section: Board */

type BoardTask = { id: string; columnId: string; swimlaneId?: string; title: string; due: string };

const BOARD_COLUMNS = [
  { id: "waiting", label: "Waiting", tone: "neutral" as const },
  { id: "in_progress", label: "In progress", tone: "warning" as const },
  { id: "testing", label: "Testing", tone: "info" as const },
  { id: "completed", label: "Completed", tone: "success" as const },
];

const BOARD_LANES = [
  { id: "jaak", label: "Jaak Parik" },
  { id: "tom", label: "Tom Riiberg" },
  { id: "none", label: "Unassigned" },
];

const INITIAL_BOARD_TASKS: BoardTask[] = [
  { id: "51", columnId: "waiting", swimlaneId: "jaak", title: "Chase Acme for overdue INV-2044", due: "21.07.2026" },
  { id: "38", columnId: "waiting", swimlaneId: "jaak", title: "Review Q2 purchase imports", due: "24.07.2026" },
  { id: "42", columnId: "in_progress", swimlaneId: "jaak", title: "Fix VAT rounding on credit notes", due: "12.07.2026" },
  { id: "29", columnId: "in_progress", swimlaneId: "tom", title: "Vendor snapshot refresh", due: "—" },
  { id: "47", columnId: "testing", swimlaneId: "tom", title: "Add assignee filter to tasks", due: "25.07.2026" },
  { id: "63", columnId: "completed", swimlaneId: "tom", title: "Bump @trf/ui2", due: "19.07.2026" },
  { id: "55", columnId: "waiting", swimlaneId: "none", title: "Decide on Kanban column order", due: "31.07.2026" },
];

function BoardDemo() {
  const [tasks, setTasks] = useState(INITIAL_BOARD_TASKS);
  const [lanes, setLanes] = useState(true);
  const [moved, setMoved] = useState<string>();

  const counts = (id: string) => tasks.filter((t) => t.columnId === id).length;

  return (
    <div>
      <Row gap={4} className="mb-4">
        <Label className="flex items-center gap-2 text-sm font-normal">
          <Switch checked={lanes} onCheckedChange={setLanes} />
          Swimlanes by assignee
        </Label>
        <Button variant="ghost" size="sm" onClick={() => setTasks(INITIAL_BOARD_TASKS)}>Reset</Button>
      </Row>

      <Board<BoardTask>
        columns={BOARD_COLUMNS.map((c) => ({
          id: c.id,
          label: c.label,
          icon: <StatusBadge tone={c.tone} className="size-2 p-0" />,
          badge: <Badge variant="secondary">{counts(c.id)}</Badge>,
        }))}
        swimlanes={lanes ? BOARD_LANES.map((l) => ({
          id: l.id,
          label: l.label,
          meta: `${tasks.filter((t) => t.swimlaneId === l.id).length} tasks`,
        })) : undefined}
        items={tasks}
        emptyCell={<Text size="xs" tone="muted">Drop here</Text>}
        renderCard={(task) => (
          <div className="rounded-md border border-border bg-card p-2.5">
            <Text size="xs" tone="muted" mono>#{task.id}</Text>
            <Text size="sm" weight="medium" className="mt-1">{task.title}</Text>
            <Text size="xs" tone="muted" mono className="mt-1">{task.due}</Text>
          </div>
        )}
        onMove={(item, to) => {
          setTasks((prev) => prev.map((t) => (t.id === item.id
            ? { ...t, columnId: to.columnId, swimlaneId: to.swimlaneId ?? t.swimlaneId }
            : t)));
          setMoved(`#${item.id} → ${to.columnId}${to.swimlaneId ? ` / ${to.swimlaneId}` : ""}`);
        }}
      />

      <Text size="xs" tone="muted" className="mt-3 block">
        Drag a card between columns to change its status, or across a swimlane to reassign it.
        Empty columns stay visible: a status with nothing in it is information too.{" "}
        {moved ? `Last move: ${moved}.` : ""}
      </Text>
    </div>
  );
}

function MarkdownEditorDemo() {
  const [value, setValue] = useState(
    "Select some text and hit **Bold**, or drop the caret on an empty line and\nhit the code-block button.\n"
  );
  return (
    <div className="max-w-3xl">
      <Field label="Notes">
        <MarkdownEditor
          value={value}
          onChange={setValue}
          rows={10}
          textareaClassName="font-mono text-sm"
          placeholder="Markdown supported…"
        />
      </Field>
      <div className="mt-6 rounded-md border border-border p-4">
        <Text size="xs" tone="muted" className="mb-2 block uppercase tracking-wide">Rendered</Text>
        <Markdown>{value}</Markdown>
      </div>
    </div>
  );
}

function MarkdownDemo() {
  return (
    <div className="w-full max-w-xl rounded-lg border border-border bg-card p-4 text-card-foreground">
      <Markdown>{SAMPLE_MD}</Markdown>
    </div>
  );
}

/* -------------------------------------------------- section: Brand marks */

function BrandMarksDemo() {
  return (
    <div className="flex w-full flex-col gap-6">
      <div>
        <Text size="xs" tone="muted" className="mb-3 block">
          Third-party marks Lucide does not carry, shared from `@trf/ui2` so every service uses the
          same file. `size` sets the box the mark fits into; the aspect ratio is kept, so the
          portrait Apple mark is never squashed.
        </Text>
        <div className="flex flex-wrap items-end gap-8">
          {BRAND_MARKS.map((m) => (
            <div key={m.name} className="flex flex-col items-center gap-3">
              <div className="flex items-end gap-4">
                {[16, 24, 32, 48].map((s) => (
                  <BrandMark key={s} name={m.name} size={s} />
                ))}
              </div>
              <Text size="xs" mono tone="muted">
                {m.name} · {m.monochrome ? "currentColor" : "fixed brand colors"}
              </Text>
            </div>
          ))}
        </div>
      </div>

      <Separator />

      <div>
        <Text size="xs" tone="muted" className="mb-3 block">
          Monochrome marks inherit `currentColor` like a Lucide icon, so they follow the surrounding
          text token and need no styling on an inverted surface. Multicolor marks keep the brand
          palette and ignore text color, as their guidelines require.
        </Text>
        <div className="flex flex-wrap items-start gap-4">
          {[
            { surface: "border border-border", mark: <AppleMark size={28} />, caption: "default" },
            { surface: "bg-primary", mark: <AppleMark size={28} className="text-primary-foreground" />, caption: "text-primary-foreground" },
            { surface: "bg-foreground", mark: <AppleMark size={28} className="text-background" />, caption: "text-background" },
            { surface: "border border-border", mark: <GoogleMark size={28} />, caption: "on a light chip" },
          ].map((c, i) => (
            <div key={i} className="flex w-24 flex-col items-center gap-1.5">
              <div className={cn("flex size-14 items-center justify-center rounded-lg", c.surface)}>{c.mark}</div>
              <Text size="xs" tone="muted" className="text-center">{c.caption}</Text>
            </div>
          ))}
          <div className="flex w-24 flex-col items-center gap-1.5">
            <div className="flex size-14 items-center justify-center rounded-lg bg-primary opacity-60">
              <GoogleMark size={28} />
            </div>
            <Text size="xs" tone="muted" className="text-center">don't — put it on a light chip instead</Text>
          </div>
        </div>
      </div>

      <Separator />

      <div>
        <Text size="xs" tone="muted" className="mb-3 block">
          The real use case — sign-in buttons. Inside a `Button` the mark is constrained to 16px by
          `[&_svg]:size-4`, same as a Lucide icon, and stays decorative (the label carries the
          name). Apple's uses `variant="inverse"` — dark fill with a light mark in light mode, white
          fill with a dark mark in dark mode, per Apple's guidelines. Toggle the theme.
        </Text>
        <div className="flex w-full max-w-xs flex-col gap-2">
          <Button variant="secondary" className="justify-center">
            <GoogleMark /> Continue with Google
          </Button>
          <Button variant="inverse" className="justify-center">
            <AppleMark /> Continue with Apple
          </Button>
        </div>
      </div>

      <Separator />

      <div className="w-full max-w-md overflow-hidden rounded-lg border border-border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>name</TableHead>
              <TableHead>Mark</TableHead>
              <TableHead>Tintable</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {BRAND_MARKS.map((m) => (
              <TableRow key={m.name}>
                <TableCell className="font-mono">{m.name}</TableCell>
                <TableCell><BrandMark name={m.name} size={20} /></TableCell>
                <TableCell>{m.monochrome ? "yes" : "no"}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
      <Text size="xs" tone="muted">
        Adding one is two steps: drop the SVG in `src/assets/`, add an entry to `MARKS` in
        `src/components/brand-mark.tsx`. This page and `BRAND_MARKS` pick it up automatically. See
        `src/assets/README.md`.
      </Text>
    </div>
  );
}

/* ------------------------------------------------------- section: Colors */

const COLOR_TOKENS = [
  "background", "foreground", "card", "popover", "primary", "secondary", "muted", "sunken", "table-head", "accent",
  "destructive", "success", "warning", "border", "input", "ring",
];

function ColorBadgeDemo() {
  const [color, setColor] = useState<SwatchColor>("yellow");
  return (
    <Stack gap={4}>
      <Row gap={2} wrap>
        {SWATCH_COLORS.map((c) => (
          <ColorBadge key={c} color={c}>{c[0].toUpperCase() + c.slice(1)}</ColorBadge>
        ))}
      </Row>
      <Field label="Category colour" description="Eleven palette names, stored by name. Unknown or empty renders gray.">
        <ColorSwatchPicker value={color} onChange={setColor} />
      </Field>
      <Row gap={2}>
        <ColorBadge color={color}>Review</ColorBadge>
        <ColorBadge color="">No colour set</ColorBadge>
      </Row>
    </Stack>
  );
}

// Record pages (a contact, a contract, an entry) show the record's identity as
// page content under the shell bar; it scrolls away, the crumb and the status
// pill stay. Each frame mimics the real shell bar so it reads in context.
function RecordPageFrame({ crumbs, actions, status, children }: {
  crumbs: string[]; actions: React.ReactNode; status?: React.ReactNode; children: React.ReactNode;
}) {
  return (
    <div className="overflow-hidden rounded-lg border border-border bg-background">
      <div className="flex h-14 items-center gap-1.5 border-b border-border bg-card px-6 text-sm">
        {crumbs.map((c, i) => (
          <Fragment key={c}>
            {i > 0 && <ChevronRight className="size-3.5 shrink-0 text-muted-foreground" />}
            <span className={i === crumbs.length - 1 ? "truncate font-medium" : "shrink-0 text-muted-foreground"}>{c}</span>
          </Fragment>
        ))}
        <div className="ml-auto flex shrink-0 items-center gap-2">{actions}</div>
      </div>
      {status && (
        <div className="px-5 pb-2 pt-3">
          <div className="inline-flex items-center gap-3 rounded-full bg-sunken p-1 text-sm">{status}</div>
        </div>
      )}
      <div className="flex flex-col gap-5 px-6 pb-6 pt-5">{children}</div>
    </div>
  );
}

function RecordHeaderDemo() {
  return (
    <div className="flex w-full flex-col gap-6">
      <Text size="sm" tone="muted">
        The record's name at title size, its badges, and the identifiers people check
        (Reg code, VAT, numbers, dates). Content, not chrome: it scrolls away with the
        page, while the crumb and the status pill stay in the shell bar.
      </Text>

      <RecordPageFrame
        crumbs={["CRM", "Contacts", "Honest Mistake OÜ"]}
        actions={<><Button size="sm" variant="secondary">Log interaction</Button><Button size="sm">New deal</Button></>}
      >
        <RecordHeader
          title="Honest Mistake OÜ"
          badges={<Badge variant="secondary">Customer</Badge>}
          facts={[
            { label: "Reg code", value: "16281128", mono: true },
            { label: "VAT", value: "EE102766353", mono: true },
            { label: "Country", value: "Estonia" },
          ]}
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <Card><CardContent className="pt-6"><Text size="sm" tone="muted">Contact details, addresses…</Text></CardContent></Card>
          <Card><CardContent className="pt-6"><Text size="sm" tone="muted">Deals, interactions…</Text></CardContent></Card>
        </div>
      </RecordPageFrame>

      <RecordPageFrame
        crumbs={["Contracts", "Office lease, Tallinn"]}
        status={<StatusBadge tone="success">active</StatusBadge>}
        actions={<><Button size="sm" variant="secondary">Suspend</Button><Button size="sm">Invoice now</Button></>}
      >
        <RecordHeader
          title="Office lease, Tallinn"
          facts={[
            { label: "Contract no.", value: "C-2026-014", mono: true },
            { label: "Customer", value: "Pukser OÜ" },
            { label: "Period", value: "1 Jan 2026 – 31 Dec 2027" },
          ]}
          description="Monthly rent and service charge, billed on the first working day."
        />
        <Card><CardContent className="pt-6"><Text size="sm" tone="muted">Items, billing schedule…</Text></CardContent></Card>
      </RecordPageFrame>

      <RecordPageFrame
        crumbs={["Ledger", "Entries", "Entry #1042"]}
        status={<><StatusBadge tone="success">posted</StatusBadge><Text size="sm" tone="muted" className="pr-2">Period: September 2026</Text></>}
        actions={<><Button size="sm" variant="secondary">Reverse</Button><Button size="sm" variant="secondary" className="px-2" title="Copy" aria-label="Copy"><Copy /></Button></>}
      >
        <RecordHeader
          title="Entry #1042"
          facts={[
            { label: "Date", value: "28 Sep 2026" },
            { label: "Reference", value: "INV-2026-0931", mono: true },
            { label: "Currency", value: "EUR" },
          ]}
          description="Sales invoice 2026-0931, Pukser OÜ"
        />
        <Card><CardContent className="pt-6"><Text size="sm" tone="muted">Journal lines…</Text></CardContent></Card>
      </RecordPageFrame>
    </div>
  );
}

function ColorsSection() {
  return (
    <div className="w-full">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
        {COLOR_TOKENS.map((t) => (
          <div key={t} className="flex flex-col gap-1.5">
            <div className="h-14 rounded-lg border border-border" style={{ background: `var(--${t})` }} />
            <Text size="xs" mono>{t}</Text>
          </div>
        ))}
      </div>
      <Text size="xs" tone="muted" className="mt-3">
        Semantic tokens (`--primary` etc.), light + dark. Toggle the theme — everything re-skins
        from these. `--primary` is ink in light, amber in dark.
      </Text>
    </div>
  );
}

/* --------------------------------------------------- section: DataTable */

type Invoice = { number: string; customer: string; status: "Draft" | "Confirmed" | "Paid"; total: number };
const STATUS_VARIANT = { Draft: "secondary", Confirmed: "default", Paid: "success" } as const;

function InvoiceTable() {
  const [rows, setRows] = useState<Invoice[]>([
    { number: "1042", customer: "100 Meedia Brändi OÜ", status: "Paid", total: 1240 },
    { number: "1041", customer: "Triiberg AS", status: "Confirmed", total: 380.5 },
    { number: "1040", customer: "Foam Labs", status: "Draft", total: 96 },
    { number: "1039", customer: "Northwind OÜ", status: "Confirmed", total: 5120 },
  ]);
  const columns: ColumnDef<Invoice>[] = [
    { id: "number", accessorKey: "number", header: "Number" },
    { id: "customer", accessorKey: "customer", header: "Customer", meta: { editable: true } },
    {
      id: "status", accessorKey: "status", header: "Status",
      cell: ({ getValue }) => {
        const s = getValue() as Invoice["status"];
        return <Badge variant={STATUS_VARIANT[s]}>{s}</Badge>;
      },
    },
    {
      id: "total", accessorKey: "total", header: "Total", meta: { editable: true, align: "right" },
      cell: ({ getValue }) => `€${(getValue() as number).toLocaleString("en", { minimumFractionDigits: 2 })}`,
    },
  ];
  return (
    <div className="w-full">
      <Text size="xs" tone="muted" className="mb-2">
        Click headers to sort · type to filter · drag the grip to reorder columns · click Customer
        or Total to edit inline.
      </Text>
      <DataTable
        columns={columns}
        data={rows}
        enableSorting
        enableGlobalFilter
        enableColumnReorder
        onCellEdit={(rowIndex, columnId, value) =>
          setRows((prev) =>
            prev.map((r, i) =>
              i === rowIndex ? { ...r, [columnId]: columnId === "total" ? Number(value) || 0 : value } : r
            )
          )
        }
      />
    </div>
  );
}

/* ------------------------------------------------- section: Gallery view */

type DocRow = {
  id: string;
  file: string;
  supplier: string;
  total: number;
  status: "Done" | "Processing" | "Failed";
  invoice: "Draft" | "Confirmed" | null;
  hue: number | null;
};

const DOC_ROWS: DocRow[] = [
  { id: "d1", file: "Arve-saateleht-2997.pdf", supplier: "Barrica OÜ", total: 71.54, status: "Done", invoice: "Confirmed", hue: 210 },
  { id: "d2", file: "IMG_5901.jpg", supplier: "Scandagra Eesti AS", total: 1240.0, status: "Done", invoice: "Draft", hue: 32 },
  { id: "d3", file: "ARVE26094242.pdf", supplier: "Tallinna Jäätmete AS", total: 24.03, status: "Done", invoice: "Draft", hue: 150 },
  { id: "d4", file: "receiptstreamer.pdf", supplier: "", total: 0, status: "Failed", invoice: null, hue: null },
  { id: "d5", file: "002.png", supplier: "Super Bürootarbed OÜ", total: 31.56, status: "Processing", invoice: null, hue: 280 },
  { id: "d6", file: "Dokument nr 20260053136.pdf", supplier: "Telia Eesti AS", total: 58.02, status: "Done", invoice: "Confirmed", hue: 190 },
];

const DOC_TONE: Record<DocRow["status"], StatusTone> = {
  Done: "success",
  Processing: "info",
  Failed: "error",
};

function GalleryViewDemo() {
  const [view, setView] = useState<TableViewMode>("cards");
  const [selected, setSelected] = useState<Record<string, boolean>>({});

  const columns: ColumnDef<DocRow>[] = useMemo(
    () => [
      {
        // Media has no table column of its own — `card: "media"` places it on the
        // card, and `width: "min"` keeps it a thumbnail in the list.
        id: "thumb", header: "", enableSorting: false,
        meta: { card: "media", width: "min" },
        cell: ({ row }) =>
          row.original.hue == null ? (
            <div className="flex size-10 items-center justify-center rounded bg-muted text-muted-foreground">
              <FileText className="size-4" />
            </div>
          ) : (
            <div
              className="size-10 rounded bg-[hsl(var(--demo-hue)_60%_55%)] group-data-[slot=card]:size-full"
              style={{ "--demo-hue": String(row.original.hue) } as React.CSSProperties}
            />
          ),
      },
      {
        id: "file", accessorKey: "file", header: "File", meta: { card: "title", width: "fill" },
        cell: ({ row }) => <TextCell value={row.original.file} />,
      },
      {
        id: "supplier", accessorKey: "supplier", header: "Supplier", meta: { card: "meta", width: "min" },
        cell: ({ row }) => <TextCell value={row.original.supplier} />,
      },
      {
        id: "total", accessorKey: "total", header: "Total",
        meta: { card: "meta", align: "right", width: "min" },
        cell: ({ row }) => <MoneyCell value={row.original.total.toFixed(2)} currency="EUR" />,
      },
      {
        id: "status", accessorKey: "status", header: "Import", meta: { card: "status", width: "min" },
        cell: ({ row }) => <StatusCell tone={DOC_TONE[row.original.status]} label={row.original.status} />,
      },
      {
        id: "invoice", accessorKey: "invoice", header: "Invoice", meta: { card: "status", width: "min" },
        cell: ({ row }) =>
          row.original.invoice ? (
            <StatusCell tone={row.original.invoice === "Confirmed" ? "success" : "neutral"} label={row.original.invoice} />
          ) : (
            <StatusCell label={null} />
          ),
      },
      {
        id: "actions", header: "", enableSorting: false, meta: { card: "actions", align: "right", width: "min" },
        cell: () => (
          <ActionsCell
            // Icons cast through ActionsCell's own prop type: the demo resolves its own
            // copy of lucide-react, so LucideIcon is nominally a different type here.
            actions={[
              { label: "View file", icon: Eye, iconOnly: true, onClick: () => {} },
              { label: "Open", icon: ExternalLink, iconOnly: true, onClick: () => {} },
            ] as React.ComponentProps<typeof ActionsCell>["actions"]}
          />
        ),
      },
    ],
    []
  );

  return (
    <div className="w-full">
      <Text size="xs" tone="muted" className="mb-2">
        One set of <code>ColumnDef</code>s, two views. Each column declares which card slot it
        feeds via <code>meta.card</code> (<code>media</code>, <code>title</code>,{" "}
        <code>meta</code>, <code>status</code>, <code>actions</code>); paging, sorting and
        selection are unchanged by the switch. Select a card to see the bulk strip, which in
        gallery mode sits above the grid because there is no header row to take over.
      </Text>
      <div className="mb-3 flex items-center justify-end">
        <TableViewToggle value={view} onChange={setView} />
      </div>
      <ServerDataTable<DocRow>
        columns={columns}
        data={DOC_ROWS}
        view={view}
        pageIndex={0}
        pageSize={DOC_ROWS.length}
        pageCount={1}
        rowCount={DOC_ROWS.length}
        onPaginationChange={() => {}}
        stickyHeader={false}
        enableRowSelection
        enableSelectAll
        getRowId={(r) => r.id}
        selectedRowIds={selected}
        onSelectedRowIdsChange={setSelected}
        bulkActions={
          <>
            <SelectionBarGroup>
              <SelectionBarAction label="Download" icon={<Download />} onClick={() => setSelected({})} />
            </SelectionBarGroup>
            <SelectionBarGroup>
              <SelectionBarAction label="Confirm" icon={<Check />} variant="success" onClick={() => setSelected({})} />
              <SelectionBarAction label="Delete" icon={<Trash2 />} iconOnly variant="destructive" onClick={() => setSelected({})} />
            </SelectionBarGroup>
          </>
        }
      />
    </div>
  );
}

/* ---------------------------------------------- section: ServerDataTable */

// Domain status -> pill tone, mapped once so every status cell matches.
const STATUS_TONE: Record<InvoiceStatus, StatusTone> = {
  Draft: "neutral",
  Sent: "info",
  Paid: "success",
  Overdue: "warning",
  Cancelled: "error",
};

// Payment method -> an icon standing in for the text (IconCell keeps the label
// visible and accessible). Lucide icons only.
const METHOD_ICON: Record<PaymentMethod, LucideIcon> = {
  Wire: Landmark,
  Cash: Banknote,
  Card: CreditCard,
  "Direct debit": Repeat,
};

// One canonical amount formatter; MoneyCell passes the resulting string through.
const eur = new Intl.NumberFormat(undefined, { style: "currency", currency: "EUR" });

// Data columns (in default order) the column-options menu can hide / reorder. The
// "actions" column is fixed rightmost and stays out of this list.
const SDT_DATA_COLUMNS: { id: string; label: string; hideable: boolean }[] = [
  { id: "number", label: "Number", hideable: false },
  { id: "supplier", label: "Supplier", hideable: true },
  { id: "date", label: "Date", hideable: true },
  { id: "status", label: "Status", hideable: true },
  { id: "method", label: "Method", hideable: true },
  { id: "totalGross", label: "Total gross", hideable: true },
  { id: "payable", label: "Payable", hideable: true },
];


function ServerDataTableDemo() {
  // useTableQuery owns page / sort / filter / debounced-search state and produces a
  // stable queryKey + params. URL sync is off here so the demo does not fight the
  // kitchen sink's own navigation; real pages leave it on (the default).
  const q = useTableQuery({
    defaultSort: [{ id: "date", desc: true }],
    defaultPageSize: 20,
    filterKeys: ["status", "method"],
    syncToUrl: false,
    // Saved default view: star the current filters and this list opens with them.
    defaultViewKey: "demo-server-data-table",
  });

  const [reloadNonce, setReloadNonce] = useState(0);
  const [opened, setOpened] = useState<string>();

  // Live changes: a write from elsewhere arrives as an event naming the row;
  // the page refetches and the table glows the cells that differ. Here the
  // "elsewhere" is a button that edits the mock data and plays the event. The
  // view identity leaves the reload nonce out: it is the same list.
  const [liveChange, setLiveChange] = useState<LiveChange>();
  const liveView = JSON.stringify(q.queryKey);
  // Three kinds of change from elsewhere, each exercising one animation: a
  // sum changes in place (cells crossfade and glow), a date changes (the row
  // re-sorts and slides to its new place), a status leaves the active filter
  // (the row glows, collapses, and the next page's first row fades in).
  const playChange = (ids: string[]) => {
    setLiveChange((c) => ({ version: (c?.version ?? 0) + 1, reason: "external", ids, view: liveView }));
    setReloadNonce((n) => n + 1);
  };
  const changeSumElsewhere = () => {
    const target = rows[Math.min(2, rows.length - 1)];
    if (!target) return;
    const next: InvoiceStatus = target.status === "Paid" ? "Overdue" : "Paid";
    mutateRow(target.number, { status: next, payable: next === "Paid" ? 0 : target.totalGross });
    playChange([target.number]);
  };
  const changeDateElsewhere = () => {
    const target = rows[Math.min(4, rows.length - 1)];
    if (!target) return;
    const shift = (q.sorting[0]?.desc === false ? -3 : 3) * 86_400_000;
    mutateRow(target.number, { date: new Date(new Date(target.date).getTime() + shift).toISOString().slice(0, 10) });
    playChange([target.number]);
  };
  const leaveFilterElsewhere = () => {
    const filtered = q.filters.status as InvoiceStatus | undefined;
    if (!filtered) {
      // Narrow the list first, then the next press makes a row leave it.
      q.setFilter("status", rows[0]?.status ?? "Draft");
      return;
    }
    const targets = rows.slice(1, 3);
    if (!targets.length) return;
    const other = STATUS_OPTIONS.find((s) => s !== filtered) ?? "Paid";
    for (const t of targets) mutateRow(t.number, { status: other });
    playChange(targets.map((t) => t.number));
  };
  const [dataOrder, setDataOrder] = useState<string[]>(SDT_DATA_COLUMNS.map((c) => c.id));
  const [columnVisibility, setColumnVisibility] = useState<Record<string, boolean>>({});
  const [selected, setSelected] = useState<Record<string, boolean>>({});

  // The mock stand-in for react-query: keeps previous data during refetch and
  // serves seen queries from cache. Bumping reloadNonce forces a background
  // revalidate (a new, uncached key) so the loading line is easy to trigger.
  const queryKey = useMemo(() => [...q.queryKey, reloadNonce], [q.queryKey, reloadNonce]);
  const result = useMockQuery(queryKey, () =>
    queryTable({
      pageIndex: q.pageIndex,
      pageSize: q.pageSize,
      sorting: q.sorting,
      search: q.search,
      filters: q.filters,
    })
  );

  // Inline edits are held locally so the demo can show the committed value
  // straight away. A real page updates its query cache optimistically and rolls
  // back if the write fails.
  const [edits, setEdits] = useState<Record<string, Partial<InvoiceRow>>>({});
  const [inlineReadOnly, setInlineReadOnly] = useState(false);

  const rows = useMemo(
    () => (result.data?.rows ?? []).map((r) => (edits[r.number] ? { ...r, ...edits[r.number] } : r)),
    [result.data?.rows, edits]
  );
  const columnOrder = useMemo(() => [...dataOrder, "actions"], [dataOrder]);

  const columns: ColumnDef<InvoiceRow>[] = useMemo(
    () => [
      {
        id: "number", accessorKey: "number", header: "Number", meta: { width: "min" },
        cell: ({ row }) => <MonoCell value={row.original.number} />,
      },
      {
        id: "supplier", accessorKey: "supplier", header: "Supplier",
        cell: ({ row }) => (
          <TextCell value={row.original.supplier} subLine={`Reg ${row.original.supplierReg}`} />
        ),
      },
      {
        id: "date", accessorKey: "date", header: "Date", meta: { width: "min" },
        cell: ({ row }) => <DateCell value={row.original.date} />,
      },
      {
        // Inline-editable: the cell still renders StatusCell, so it reads
        // identically to a non-editable status column until you hover it.
        id: "status", accessorKey: "status", header: "Status", enableSorting: false,
        meta: {
          editor: {
            type: "select",
            options: STATUS_OPTIONS.map((s) => ({ value: s, label: s })),
          },
        },
        cell: ({ row }) => (
          <StatusCell tone={STATUS_TONE[row.original.status]} label={row.original.status} />
        ),
      },
      {
        id: "method", accessorKey: "method", header: "Method", enableSorting: false,
        meta: {
          editor: {
            type: "select",
            options: METHOD_OPTIONS.map((m) => ({ value: m, label: m })),
          },
        },
        cell: ({ row }) => (
          // The demo and @trf/ui2 resolve to different lucide-react copies, so the
          // icon component is cast through IconCell's own icon prop type. Real
          // consumers share one lucide-react and need no cast.
          <IconCell
            icon={METHOD_ICON[row.original.method] as React.ComponentProps<typeof IconCell>["icon"]}
            label={row.original.method}
          />
        ),
      },
      {
        id: "totalGross", accessorKey: "totalGross", header: "Total gross",
        meta: { align: "right" },
        cell: ({ row }) => {
          // Mock rows only carry gross + payable; derive a plausible Net / VAT
          // (22%) split so the hover card shows a full breakdown. Real pages pass
          // the actual net / tax / gross / payable fields.
          const gross = row.original.totalGross;
          const net = Math.round((gross / 1.22) * 100) / 100;
          const vat = Math.round((gross - net) * 100) / 100;
          return (
            <MoneyCell
              value={eur.format(gross)}
              hoverCard={
                <AmountBreakdown
                  rows={[
                    { label: "Net", value: eur.format(net) },
                    { label: "VAT (22%)", value: eur.format(vat) },
                    { label: "Gross", value: eur.format(gross) },
                    { label: "Payable", value: eur.format(row.original.payable), emphasis: true },
                  ]}
                />
              }
            />
          );
        },
      },
      {
        id: "payable", accessorKey: "payable", header: "Payable",
        meta: { align: "right" },
        cell: ({ row }) => (
          <MoneyCell value={row.original.payable === 0 ? "" : eur.format(row.original.payable)} />
        ),
      },
      {
        id: "actions", header: "", enableSorting: false, meta: { align: "right", sticky: "right", width: "min" },
        cell: ({ row }) => (
          <ActionsCell
            // Icons cast through ActionsCell's own prop type: see the method cell note.
            actions={[
              { label: "Download", icon: Download, iconOnly: true },
              { label: "Open", icon: ExternalLink, iconOnly: true, onClick: () => setOpened(row.original.number) },
            ] as React.ComponentProps<typeof ActionsCell>["actions"]}
          />
        ),
      },
    ],
    []
  );

  const hasFilters = !!q.search || Object.keys(q.filters).length > 0;
  // The selection bar's info row: net, VAT and total of the selected invoices on this page.
  const selectedTotal = rows.filter((r) => selected[r.number]).reduce((sum, r) => sum + r.totalGross, 0);
  const money = (n: number) => n.toLocaleString("en-GB", { style: "currency", currency: "EUR" });
  // Filter marks in the column headers: the page words them, the table draws them.
  const activeFilters = {
    ...(q.filters.status && {
      status: { label: `Status: ${q.filters.status}`, onClear: () => q.setFilter("status", ""), clearHint: "Click to clear" },
    }),
    ...(q.filters.method && {
      method: { label: `Method: ${q.filters.method}`, onClear: () => q.setFilter("method", ""), clearHint: "Click to clear" },
    }),
  };

  return (
    <div className="w-full">
      <TablePage
        title="Purchase invoices"
        description="5000 rows from an in-memory mock: server-side search, filter, sort, and pagination with a flicker-free loading model."
        primaryAction={<Button size="sm">New invoice</Button>}
        secondaryActions={
          <>
            <Button variant="secondary" size="sm" onClick={changeSumElsewhere} title="Another person changes the third row's status and payable: the cells crossfade and glow">
              <Radio /> Sum elsewhere
            </Button>
            <Button variant="secondary" size="sm" onClick={changeDateElsewhere} title="Another person moves the fifth row's date: it re-sorts and slides to its new place">
              <Radio /> Date elsewhere
            </Button>
            <Button variant="secondary" size="sm" onClick={leaveFilterElsewhere} title={q.filters.status ? "Another person changes two rows' status so they no longer match the filter: they glow, collapse, and the next page's rows fade in" : "First press narrows the list to one status; the next makes rows leave it"}>
              <Radio /> {q.filters.status ? "Leave filter" : "Filter, then leave"}
            </Button>
            <Button variant="secondary" size="sm" onClick={() => setReloadNonce((n) => n + 1)}>
              <RefreshCw /> Reload
            </Button>
          </>
        }
        search={{
          value: q.searchInput,
          onChange: q.setSearch,
          placeholder: "Search by number or supplier...",
        }}
        columnOptions={
          <TableColumnOptions
            iconOnly
            columns={SDT_DATA_COLUMNS}
            visibility={columnVisibility}
            onVisibilityChange={setColumnVisibility}
            order={dataOrder}
            onOrderChange={setDataOrder}
          />
        }
        filters={
          <TableFilterBar active={hasFilters} onClear={q.clearFilters} defaultView={q.defaultView}>
            <Field label="Status" htmlFor="sdt-status" className="w-44">
              <SimpleSelect
                id="sdt-status"
                value={q.filters.status ?? ""}
                onChange={(v) => q.setFilter("status", v)}
                options={STATUS_OPTIONS.map((s) => ({ value: s, label: s }))}
                placeholder="All statuses"
                noneLabel="All statuses"
              />
            </Field>
            <Field label="Method" htmlFor="sdt-method" className="w-44">
              <SimpleSelect
                id="sdt-method"
                value={q.filters.method ?? ""}
                onChange={(v) => q.setFilter("method", v)}
                options={METHOD_OPTIONS.map((m) => ({ value: m, label: m }))}
                placeholder="All methods"
                noneLabel="All methods"
              />
            </Field>
          </TableFilterBar>
        }
        notice={
          <TableFilterNotice
            active={hasFilters}
            defaultView={q.defaultView}
            matched={result.data?.rowCount}
            total={TOTAL_ROWS}
            unit="invoices"
          />
        }
        pagination={{
          pageIndex: q.pageIndex,
          pageCount: result.data?.pageCount ?? -1,
          rowCount: result.data?.rowCount,
          onPageChange: q.setPageIndex,
        }}
      >
        <ServerDataTable<InvoiceRow>
          stickyHeader="page"
          activeFilters={activeFilters}
          columns={columns}
          data={rows}
          pageIndex={q.pageIndex}
          pageSize={q.pageSize}
          pageCount={result.data?.pageCount ?? -1}
          rowCount={result.data?.rowCount}
          onPaginationChange={({ pageIndex, pageSize }) => {
            if (pageSize !== q.pageSize) q.setPageSize(pageSize);
            else q.setPageIndex(pageIndex);
          }}
          sorting={q.sorting}
          onSortingChange={q.setSorting}
          columnVisibility={columnVisibility}
          onColumnVisibilityChange={setColumnVisibility}
          columnOrder={columnOrder}
          onColumnOrderChange={(next) => setDataOrder(next.filter((id) => id !== "actions"))}
          enableRowSelection
          enableSelectAll
          getRowId={(row) => row.number}
          selectedRowIds={selected}
          onSelectedRowIdsChange={setSelected}
          bulkActions={
            <>
              <SelectionBarGroup>
                <SelectionBarAction label="Download" icon={<Download />} tooltip="Download the selected invoices as PDFs" onClick={() => setSelected({})} />
              </SelectionBarGroup>
              <SelectionBarGroup>
                <SelectionBarAction label="Confirm" icon={<Check />} variant="success" tooltip="Confirm the selected drafts" onClick={() => setSelected({})} />
                <SelectionBarAction label="Delete" icon={<Trash2 />} iconOnly variant="destructive" tooltip="Delete the selected invoices" onClick={() => setSelected({})} />
              </SelectionBarGroup>
            </>
          }
          bulkInfo={
            selectedTotal > 0 ? (
              <SelectionBarFacts
                items={[
                  { label: "Net", value: money(selectedTotal / 1.24) },
                  { label: "VAT 24%", value: money(selectedTotal - selectedTotal / 1.24) },
                  { label: "Total", value: money(selectedTotal), strong: true },
                ]}
              />
            ) : undefined
          }
          onCellEdit={(rowId, columnId, value) =>
            setEdits((prev) => ({ ...prev, [rowId]: { ...prev[rowId], [columnId]: value } }))
          }
          readOnly={inlineReadOnly}
          loading={result.isLoading}
          fetching={result.isFetching && !result.isLoading}
          liveChange={liveChange}
          onRowClick={(row) => setOpened(row.number)}
          skeletonRows={10}
          emptyMessage="No invoices match your filters."
        />
      </TablePage>

      <Row gap={3} className="mt-3">
        <Label className="flex items-center gap-2 text-sm font-normal">
          <Switch checked={inlineReadOnly} onCheckedChange={setInlineReadOnly} />
          Read-only (no write permission)
        </Label>
        {Object.keys(edits).length > 0 && (
          <Button variant="ghost" size="sm" onClick={() => setEdits({})}>
            Reset {Object.keys(edits).length} edit(s)
          </Button>
        )}
      </Row>

      <Text size="xs" tone="muted" className="mt-3 block">
        Try it: reload for the cold skeleton, then sort a header, page, or type in search (debounced)
        to see the thin loading line while the previous rows stay put. Revisit a page you have already
        seen and its rows return instantly from cache, then revalidate.{" "}
        {opened ? `Opened ${opened} (whole-row click).` : "Click any row to open it."}
      </Text>
      <Text size="xs" tone="muted" className="mt-1 block">
        Inline editing: <strong>Status</strong> and <strong>Method</strong> are editable. They render
        as ordinary cells until you hover them, then reveal a chevron and open on click. Editing a
        cell does not trigger the row click. Flip the switch above to see how the same columns read
        without write permission.
      </Text>
    </div>
  );
}

/* -------------------------------------------- section: EditableDataTable */

type TaxRate = {
  id: string;
  code: string;
  name: string;
  rate: number;
  domain: "sales" | "purchase";
  active: boolean;
};

function EditableDataTableDemo() {
  const [rows, setRows] = useState<TaxRate[]>([
    { id: "1", code: "STD22", name: "Standard rate", rate: 22, domain: "sales", active: true },
    { id: "2", code: "RED9", name: "Reduced rate", rate: 9, domain: "sales", active: true },
    { id: "3", code: "ZERO", name: "Zero-rated", rate: 0, domain: "sales", active: false },
    { id: "4", code: "PUR22", name: "Purchase standard", rate: 22, domain: "purchase", active: true },
  ]);

  const columns: ColumnDef<TaxRate>[] = [
    { id: "code", accessorKey: "code", header: "Code", meta: { editor: { type: "text" } } },
    { id: "name", accessorKey: "name", header: "Name", meta: { editor: { type: "text" } } },
    {
      id: "rate", accessorKey: "rate", header: "Rate %",
      meta: { align: "right", editor: { type: "number", min: 0, max: 100, step: 0.1 } },
    },
    {
      id: "domain", accessorKey: "domain", header: "Domain",
      meta: {
        editor: {
          type: "select",
          options: [
            { value: "sales", label: "Sales" },
            { value: "purchase", label: "Purchase" },
          ],
        },
      },
    },
    {
      id: "active", accessorKey: "active", header: "Active",
      meta: { align: "center", editor: { type: "switch" } },
    },
  ];

  return (
    <div className="w-full max-w-3xl">
      <Text size="xs" tone="muted" className="mb-2">
        Every cell edits inline: type into text / number (Enter commits, Esc reverts), pick the
        domain, toggle Active. Edits update the row in place — no navigation to a separate page.
      </Text>
      <EditableDataTable<TaxRate>
        columns={columns}
        data={rows}
        getRowId={(r) => r.id}
        onCellEdit={(rowId, columnId, value) =>
          setRows((prev) =>
            prev.map((r) => (r.id === rowId ? { ...r, [columnId]: value } : r))
          )
        }
      />
    </div>
  );
}

/* ------------------------------------------- section: RecordPaymentDialog */

const RP_LABELS = {
  payTitle: "Pay this invoice",
  recordTitle: "Record payment",
  payDescription:
    "Queues the payment on the account below. It books when the bank statement confirms it.",
  recordDescription: "Marks this invoice paid and writes the journal entries now.",
  fromAccount: "Paying from",
  intoAccount: "Received into",
  selectAccount: "Choose an account",
  change: "change",
  amount: "Amount",
  date: "Date",
  payAction: "Queue payment",
  recordAction: "Record payment",
  cancel: "Cancel",
  noAccounts: "No bank or cash account is set up yet.",
  working: "Working…",
};

const RP_ONE_ACCOUNT = [
  {
    id: "a1",
    label: "EE39 7700 7710 0631 1446",
    kind: "iban" as const,
    railSentence: "Will be sent to LHV via Connect.",
    isDefault: true,
  },
];

const RP_MANY_ACCOUNTS = [
  ...RP_ONE_ACCOUNT,
  {
    id: "a2",
    label: "EE96 1010 0120 2362 6229",
    kind: "iban" as const,
    railSentence: "Will be added to the next bank file.",
  },
  { id: "a3", label: "Kassa", kind: "cash" as const },
];

function RecordPaymentDialogDemo() {
  const [open, setOpen] = useState<null | "one" | "many" | "record" | "none">(null);
  const [busy, setBusy] = useState(false);

  const submit = () => {
    setBusy(true);
    setTimeout(() => {
      setBusy(false);
      setOpen(null);
    }, 900);
  };

  return (
    <Stack gap={3}>
      <Text tone="muted" size="sm">
        Settling a document where the user already is. With one account the picker
        collapses to a sentence — asking someone to choose from a list of one is the
        archetypal form-not-flow — and the rail is always stated, never asked.
      </Text>
      <Row gap={2} className="flex-wrap">
        <Button onClick={() => setOpen("one")}>Pay · one account</Button>
        <Button variant="secondary" onClick={() => setOpen("many")}>
          Pay · several accounts
        </Button>
        <Button variant="secondary" onClick={() => setOpen("record")}>
          Record · sales invoice
        </Button>
        <Button variant="secondary" onClick={() => setOpen("none")}>
          No accounts set up
        </Button>
      </Row>

      <RecordPaymentDialog
        open={open === "one"}
        onClose={() => setOpen(null)}
        mode="pay"
        documentLabel="OS-2026-0042"
        counterpartyName="Telia Eesti AS"
        currencyCode="EUR"
        outstandingAmount="124.50"
        accounts={RP_ONE_ACCOUNT}
        busy={busy}
        onSubmit={submit}
        labels={RP_LABELS}
      />
      <RecordPaymentDialog
        open={open === "many"}
        onClose={() => setOpen(null)}
        mode="pay"
        documentLabel="OS-2026-0043"
        counterpartyName="Pukser OÜ"
        currencyCode="EUR"
        outstandingAmount="1240.00"
        accounts={RP_MANY_ACCOUNTS}
        warning="This IBAN is not among the supplier's known accounts."
        busy={busy}
        onSubmit={submit}
        labels={RP_LABELS}
      />
      <RecordPaymentDialog
        open={open === "record"}
        onClose={() => setOpen(null)}
        mode="record"
        documentLabel="MA-2026-0107"
        counterpartyName="Oakheart OÜ"
        currencyCode="EUR"
        outstandingAmount="89.00"
        accounts={RP_MANY_ACCOUNTS}
        defaultAccountId="a3"
        busy={busy}
        onSubmit={submit}
        labels={RP_LABELS}
      />
      <RecordPaymentDialog
        open={open === "none"}
        onClose={() => setOpen(null)}
        mode="pay"
        documentLabel="OS-2026-0044"
        outstandingAmount="10.00"
        accounts={[]}
        busy={busy}
        onSubmit={submit}
        labels={RP_LABELS}
      />
    </Stack>
  );
}

/* ------------------------------------------------ section: RowEditModal */

type Currency = {
  code: string;
  name: string;
  symbol: string;
  rate: number;
  isDefault: boolean;
};

function RowEditModalDemo() {
  const [rows, setRows] = useState<Currency[]>([
    { code: "EUR", name: "Euro", symbol: "€", rate: 1, isDefault: true },
    { code: "USD", name: "US Dollar", symbol: "$", rate: 0.92, isDefault: false },
    { code: "GBP", name: "Pound Sterling", symbol: "£", rate: 1.17, isDefault: false },
  ]);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Currency | null>(null);

  const fields: RowEditField[] = [
    { key: "code", label: "Code", required: true, description: "ISO 4217, e.g. EUR." },
    { key: "name", label: "Name", required: true },
    { key: "symbol", label: "Symbol" },
    {
      key: "rate", label: "Rate to base", type: "number", step: 0.0001, required: true,
      validate: (v) => (Number(v) > 0 ? null : "Rate must be greater than zero."),
    },
    {
      key: "isDefault", label: "Default currency", type: "switch",
      description: "The org's base currency.",
    },
  ];

  const columns: ColumnDef<Currency>[] = [
    {
      id: "code", accessorKey: "code", header: "Code",
      cell: ({ row }) => <MonoCell value={row.original.code} />,
    },
    { id: "name", accessorKey: "name", header: "Name" },
    { id: "symbol", accessorKey: "symbol", header: "Symbol" },
    {
      id: "rate", accessorKey: "rate", header: "Rate", meta: { align: "right" },
      cell: ({ getValue }) => (getValue() as number).toFixed(4),
    },
    {
      id: "default", header: "",
      cell: ({ row }) => (row.original.isDefault ? <Badge variant="success">Default</Badge> : null),
    },
    {
      id: "actions", header: "", meta: { align: "right" },
      cell: ({ row }) => (
        <ActionsCell
          actions={[
            {
              label: "Edit", icon: Pencil,
              onClick: () => {
                setEditing(row.original);
                setOpen(true);
              },
            },
          ] as React.ComponentProps<typeof ActionsCell>["actions"]}
        />
      ),
    },
  ];

  return (
    <div className="w-full max-w-2xl">
      <Text size="xs" tone="muted" className="mb-2">
        Click Edit to change a currency in a modal instead of a separate page. Validation blocks a
        zero rate; Save is simulated (600ms) with a pending state, and closes on success.
      </Text>
      <DataTable columns={columns} data={rows} enableSorting={false} />
      <RowEditModal<Currency>
        open={open}
        onOpenChange={setOpen}
        title={editing ? `Edit ${editing.code}` : "Edit currency"}
        description="Update the currency and save without leaving the list."
        fields={fields}
        value={editing}
        onSubmit={async (next) => {
          await new Promise((resolve) => setTimeout(resolve, 600));
          setRows((prev) => prev.map((c) => (c.code === editing?.code ? next : c)));
        }}
      />
    </div>
  );
}

/* ------------------------------------------------ section: Sidebar (organism) */

function SidebarDemo() {
  const [active, setActive] = useState("invoices");
  const leaf = (id: string, label: string) => (
    <SidebarMenuItem>
      <SidebarMenuButton isActive={active === id} onClick={() => setActive(id)}>{label}</SidebarMenuButton>
    </SidebarMenuItem>
  );
  return (
    <div className="h-[540px] w-full overflow-hidden rounded-lg border border-border">
      <SidebarProvider defaultOpenGroups={["sales"]}>
        <div className="flex h-full w-full">
          <Sidebar>
            <SidebarHeader><SidebarBrand /></SidebarHeader>
            <SidebarContent>
              <SidebarMenu>
                <SidebarMenuItem>
                  <SidebarMenuButton groupId="sales" icon={<BadgeDollarSign />} tooltip="Sales">Sales</SidebarMenuButton>
                  <SidebarMenuSub groupId="sales">
                    {leaf("invoices", "Invoices")}{leaf("offers", "Offers")}{leaf("waybills", "Waybills")}
                  </SidebarMenuSub>
                </SidebarMenuItem>
                <SidebarMenuItem>
                  <SidebarMenuButton groupId="purchase" icon={<Receipt />} tooltip="Purchase">Purchase</SidebarMenuButton>
                  <SidebarMenuSub groupId="purchase">{leaf("bills", "Bills")}{leaf("orders", "Orders")}</SidebarMenuSub>
                </SidebarMenuItem>
                <SidebarMenuItem>
                  <SidebarMenuButton icon={<ScrollText />} tooltip="Ledger" isActive={active === "ledger"} onClick={() => setActive("ledger")}>Ledger</SidebarMenuButton>
                </SidebarMenuItem>
                <SidebarMenuItem>
                  <SidebarMenuButton icon={<Handshake />} tooltip="CRM" isActive={active === "crm"} onClick={() => setActive("crm")}>CRM</SidebarMenuButton>
                </SidebarMenuItem>
                <SidebarMenuItem>
                  <SidebarMenuButton icon={<PieChart />} tooltip="Reports" isActive={active === "reports"} onClick={() => setActive("reports")}>Reports</SidebarMenuButton>
                </SidebarMenuItem>
                <SidebarMenuItem>
                  <SidebarMenuButton icon={<Settings />} tooltip="Settings" isActive={active === "settings"} onClick={() => setActive("settings")}>Settings</SidebarMenuButton>
                </SidebarMenuItem>
              </SidebarMenu>
            </SidebarContent>
            <SidebarFooter><SidebarTrigger /></SidebarFooter>
          </Sidebar>
          <main className="min-w-0 flex-1 overflow-y-auto p-6">
            <H1 className="capitalize">{active}</H1>
            <Text tone="muted" className="mt-1">
              Collapse the rail (bottom-left): sub-items close first, then it narrows to icons —
              which stay centered and never move. Open a group to see the grid accordion.
            </Text>
            <Text tone="muted" className="mt-3">
              Drag the rail's right edge to resize it (200 to 400 px). Narrower than 150 px it snaps
              to the icon rail; dragging the icon rail out expands it again; double-click the edge
              resets 256 px. Collapsed state and width live in one cookie on the apex domain
              (<code>trf-sidebar</code>), so every app shares them; this demo box and the page's own
              menu share it too.
            </Text>
          </main>
        </div>
      </SidebarProvider>
    </div>
  );
}

/* ------------------------------------- section: Sidebar, grouped menu */

/* The sink's light/dark state, so a demo can carry the same moon/sun button the sink's own
   rail has. The app owns the theme; ui2 only draws the button. */
const DemoThemeContext = createContext<{ dark: boolean; toggle: () => void }>({ dark: false, toggle: () => {} });

/* The whole product in one menu, the way the app shell is meant to render it: ten coloured
   groups, one open at a time, counts for what waits, Settings three levels deep. The tree is
   mock data; the shell gets the real one from the discovery service. */
type MenuNode = {
  id: string;
  label: string;
  icon?: LucideIcon;
  color?: SidebarColor;
  count?: number;
  destructive?: boolean;
  items?: MenuNode[];
};

const leaves = (prefix: string, labels: string[]): MenuNode[] =>
  labels.map((label) => ({ id: `${prefix}-${label.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`, label }));

const SETTINGS_SECTIONS: [string, string[]][] = [
  ["Organisation", ["Organisation profile", "Members", "Agents", "Employees", "Locations", "Location types", "Projects", "Project types"]],
  ["Accounting", ["Chart of accounts", "Periods", "Currencies", "Tax rates", "Account mappings", "Dimensions", "Units", "Numbering series"]],
  ["Banking and payments", ["Banks", "Bank types", "Payment settings", "Card payments"]],
  ["Sales and invoicing", ["Invoice settings", "E-invoice"]],
  ["Purchases", ["Purchase settings", "Approval flow", "Email import"]],
  ["Products and stock", ["Product settings", "Stock settings"]],
  ["Contracts", ["Contract settings"]],
  ["CRM", ["Task statuses", "Task categories", "Task webhooks"]],
  ["AI", ["AI settings"]],
  ["Developer", ["API keys", "MCP keys", "Audit log"]],
];

const GROUPED_MENU: MenuNode[] = [
  { id: "my-trivis", label: "My Trivis", icon: House, color: "magenta", count: 7, items: [
    { id: "overview", label: "Overview" }, { id: "inbox", label: "Inbox", count: 7 }, { id: "tasks", label: "Tasks" },
    ...leaves("home", ["Accountant overview", "My companies", "Billing"]) ] },
  { id: "ai-tools", label: "AI Tools", icon: Bot, color: "cyan", items: leaves("ai", ["Chat", "History", "Approvals", "Agents"]) },
  { id: "sales", label: "Sales", icon: BadgeDollarSign, color: "green", count: 1, items: [
    { id: "sales-invoices", label: "Invoices", count: 1 },
    ...leaves("sales", ["POS", "Customers", "Interactions", "Pipeline", "New businesses", "Products", "Receipts"]) ] },
  { id: "purchase", label: "Purchase", icon: Receipt, color: "orange", count: 3, items: [
    { id: "purchase-invoices", label: "Invoices and receipts", count: 3 },
    ...leaves("purchase", ["Approvals", "Suppliers", "To pay", "Upload invoices"]) ] },
  { id: "warehouse", label: "Warehouse", icon: Warehouse, color: "violet", items: leaves("warehouse", ["Stock", "Stock documents", "Reservations", "Locations"]) },
  { id: "bank", label: "Bank", icon: Landmark, color: "blue", count: 2, items: [
    ...leaves("bank", ["Banks and cash", "Statements"]), { id: "bank-unmatched", label: "Unmatched rows", count: 2 },
    ...leaves("bank", ["Payments", "Pending payments"]) ] },
  { id: "payroll", label: "Payroll", icon: Banknote, color: "purple", items: leaves("payroll", ["Employees", "Contracts", "Absences", "Calculation", "Payout"]) },
  { id: "taxes", label: "Taxes", icon: Percent, color: "red", count: 1, items: [
    { id: "taxes-overview", label: "Overview and deadlines", count: 1 },
    ...leaves("taxes", ["VAT return (KMD)", "TSD", "Tax payment"]) ] },
  { id: "company", label: "Company", icon: Building2, color: "teal", items: leaves("company", [
    "Owners and dividends", "Loans and leasing", "Assets", "Rentals", "Reservations", "Vehicles and driving log", "Investments", "Contracts", "Tables"]) },
  { id: "reports", label: "Reports", icon: PieChart, color: "yellow", items: leaves("reports", [
    "Balance sheet", "Income statement", "Cash flow", "Turnover sheet", "General ledger", "Journal", "Entries", "Dimensions", "Accountable persons", "Annual report"]) },
  { id: "settings", label: "Settings", icon: Settings, color: "gray", items: [
    { id: "settings-user-settings", label: "User settings" },
    ...SETTINGS_SECTIONS.map(([title, pages]): MenuNode => {
      const id = `settings-${title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
      return { id: `${id}-section`, label: title, items: leaves(id, pages) };
    }),
    { id: "sign-out", label: "Sign out", destructive: true },
  ] },
];

/** The rows from the top of the menu down to `id`, the page itself last. */
function menuTrail(nodes: MenuNode[], id: string, above: MenuNode[] = []): MenuNode[] | null {
  for (const n of nodes) {
    if (n.id === id) return [...above, n];
    const found = n.items && menuTrail(n.items, id, [...above, n]);
    if (found) return found;
  }
  return null;
}

const MENU_PAGES: { node: MenuNode; trail: string[] }[] = (function flat(nodes: MenuNode[], trail: string[]): { node: MenuNode; trail: string[] }[] {
  return nodes.flatMap((n) => (n.items ? flat(n.items, [...trail, n.label]) : [{ node: n, trail }]));
})(GROUPED_MENU, []);

/* The org block of the rail, as the app shell draws it: the whole block is the switcher's
   trigger, with the plan and this month's use of it under the name ("Standard  Usage 58%").
   Mock figures; the shell reads them from billing. */
const DEMO_PLANS = ["Standard", "Free", "Premium"];
const demoPlan = (org: OrgSwitcherOrg) => {
  const i = Number(org.id) - 1;
  return { plan: DEMO_PLANS[i % DEMO_PLANS.length], usedPct: (i * 37 + 58) % 100 };
};

function GroupedMenuBrand({ onAction }: { onAction: (what: string) => void }) {
  const { collapsed } = useSidebar();
  const [org, setOrg] = useState(MANY_ORGS[0]);
  const { plan, usedPct } = demoPlan(org);
  return (
    <OrgSwitcher
      orgs={MANY_ORGS}
      currentSlug={org.slug}
      onSelect={setOrg}
      orgHref={(o) => `#${o.slug}`}
      // 3px up into the header and 7px right: the panel's magnifier and search text then sit
      // exactly on the rail's own (icon at 20px and text at 45px from the rail's edge, field
      // centre 74px from its top), so opening the switcher reads as the same field changing
      // its question.
      sideOffset={-3}
      alignOffset={7}
      actions={[
        { id: "add", label: "Add a new company", icon: <Plus />, onSelect: () => onAction("Add a new company") },
        { id: "logout", label: "Log out", icon: <LogOut />, destructive: true, onSelect: () => onAction("Log out") },
      ]}
    >
      {/* The hover is a rounded block inset 8px from the button's edges; the button itself
          keeps the header's full size (h-14, the height of the page's top bar). */}
      <button
        type="button"
        className="relative isolate w-full before:absolute before:inset-2 before:-z-10 before:rounded-md before:transition-colors hover:before:bg-muted"
      >
        <div className="flex h-14 w-full items-center gap-2 overflow-hidden px-4">
          <Avatar name={org.name} colorKey={org.slug} size={28} className="shrink-0" />
          <div
            className={cn(
              "flex min-w-0 flex-1 items-center gap-1 overflow-hidden transition-[max-width,opacity] duration-200",
              collapsed ? "max-w-0 opacity-0" : "max-w-[30rem] opacity-100"
            )}
          >
            <div className="min-w-0 flex-1 text-left">
              <Text as="span" size="sm" weight="semibold" className="block min-w-0 truncate leading-tight">{org.name}</Text>
              <Text as="span" size="xs" tone="muted" className="block truncate">
                <span className="flex min-w-0 items-center gap-1.5">
                  <span className="min-w-0 truncate">{plan}</span>
                  <Gauge className="size-3.5 shrink-0" aria-hidden />
                  <span className="shrink-0 tabular-nums">Usage {usedPct}%</span>
                </span>
              </Text>
            </div>
            <ChevronsUpDown className="size-4 shrink-0 text-muted-foreground" />
          </div>
        </div>
      </button>
    </OrgSwitcher>
  );
}

/* Phone only: the ✕ that closes the full-screen menu. The shell has it in its mobile bar. */
function GroupedMenuClose() {
  const { setMobileOpen } = useSidebar();
  return (
    <Button variant="ghost" size="icon" className="shrink-0 md:hidden" onClick={() => setMobileOpen(false)} aria-label="Close menu">
      <X />
    </Button>
  );
}

function GroupedMenuSearch({ query, setQuery }: { query: string; setQuery: (v: string) => void }) {
  const { collapsed } = useSidebar();
  if (collapsed) return null;
  return (
    <div className="px-2 pb-1">
      <SearchInput
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        onClear={() => setQuery("")}
        placeholder="Search…"
        aria-label="Search menu"
        className="h-9 bg-sidebar-field focus-visible:bg-sidebar-field-focus"
      />
    </div>
  );
}

function GroupedSidebarDemo() {
  const [active, setActive] = useState("overview");
  const [open, setOpen] = useState<string[]>(["my-trivis"]);
  const [query, setQuery] = useState("");
  const [said, setSaid] = useState<string | null>(null);
  const theme = useContext(DemoThemeContext);

  const trail = useMemo(() => menuTrail(GROUPED_MENU, active) ?? [], [active]);
  // The groups the current page sits inside: the ones that fill while they are closed.
  const around = useMemo(() => new Set(trail.slice(0, -1).map((n) => n.id)), [trail]);
  const q = query.trim().toLowerCase();
  const results = q ? MENU_PAGES.filter((p) => `${p.node.label} ${p.trail.join(" ")}`.toLowerCase().includes(q)) : [];

  const go = (id: string) => { setActive(id); setSaid(null); };
  // From the search: open the page's groups too, as the shell does for the current route.
  const pick = (id: string) => {
    setOpen((menuTrail(GROUPED_MENU, id) ?? []).slice(0, -1).map((n) => n.id));
    setQuery("");
    go(id);
  };

  const row = (n: MenuNode, top: boolean): React.ReactNode => {
    const Icon = n.icon;
    if (n.items) {
      return (
        <SidebarMenuItem key={n.id} color={top ? n.color : undefined}>
          <SidebarMenuButton
            groupId={n.id}
            icon={Icon ? <Icon /> : undefined}
            tooltip={n.label}
            count={n.count}
            hasActive={around.has(n.id)}
          >
            {n.label}
          </SidebarMenuButton>
          <SidebarMenuSub groupId={n.id}>{n.items.map((c) => row(c, false))}</SidebarMenuSub>
        </SidebarMenuItem>
      );
    }
    return (
      <SidebarMenuItem key={n.id}>
        <SidebarMenuButton
          isActive={active === n.id}
          count={n.count}
          variant={n.destructive ? "destructive" : "default"}
          onClick={() => go(n.id)}
        >
          {n.label}
        </SidebarMenuButton>
      </SidebarMenuItem>
    );
  };

  return (
    <div className="h-[760px] w-full overflow-hidden rounded-lg border border-border">
      <SidebarProvider accordion openGroups={open} onOpenGroupsChange={setOpen}>
        <div className="flex h-full w-full">
          <Sidebar>
            <SidebarHeader className="border-b-0 max-md:pr-2">
              <div className="min-w-0 flex-1"><GroupedMenuBrand onAction={setSaid} /></div>
              <GroupedMenuClose />
            </SidebarHeader>
            {/* flex column + mt-auto on the last row: see the comment there. */}
            <SidebarContent className="flex flex-col pt-0">
              <GroupedMenuSearch query={query} setQuery={setQuery} />
              {q ? (
                <SidebarMenu>
                  {results.length === 0 ? (
                    <Text className="px-3 py-2 text-sm text-muted-foreground">No matches</Text>
                  ) : results.map(({ node, trail: t }) => (
                    <SidebarMenuItem key={node.id}>
                      <SidebarMenuButton isActive={active === node.id} onClick={() => pick(node.id)}>
                        <span className="flex min-w-0 flex-col">
                          <span className="truncate">{node.label}</span>
                          <span className="truncate text-xs text-muted-foreground">{t.join(" › ")}</span>
                        </span>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  ))}
                </SidebarMenu>
              ) : (
                <SidebarMenu>{GROUPED_MENU.map((n) => row(n, true))}</SidebarMenu>
              )}
              {/* The last row of the scrolling column, not a fixed footer: light/dark on the left,
                  collapse on the right. mt-auto rests it on the bottom of the rail while the menu
                  is shorter than the rail; a taller menu pushes it down and it scrolls away with
                  the rest. On the rail the theme button folds away, as in the sink. */}
              <div className="mt-auto flex shrink-0 items-center px-2 pt-2">
                <ThemeToggle dark={theme.dark} onToggle={theme.toggle} />
                <SidebarTrigger />
              </div>
            </SidebarContent>
          </Sidebar>
          <main className="min-w-0 flex-1 overflow-y-auto p-6">
            {/* Below md the rail is gone and the menu is a full-screen panel behind this button. */}
            <div className="mb-3 flex items-center gap-2 md:hidden">
              <SidebarMobileTrigger />
              <Text tone="muted" className="text-sm">Open the menu</Text>
            </div>
            <Text tone="muted" className="text-sm">{trail.map((n) => n.label).join(" / ")}</Text>
            <H1 className="mt-1">{trail[trail.length - 1]?.label}</H1>
            {said && <Text className="mt-3">Organisation switcher: {said}.</Text>}
            <Text tone="muted" className="mt-3">
              <code>color</code> on a top-level item gives the group a colour from the menu palette:
              the icon carries it all the time, the tree line takes a trace of it and the current page
              is filled with it. The open group's own row stays unmarked. Rows inside inherit it.
            </Text>
            <Text tone="muted" className="mt-3">
              <code>accordion</code> on the provider keeps one group open per level. Open Sales while
              you are on Overview: My Trivis closes and its row fills, because its page is now out of
              sight (<code>hasActive</code>). Settings is three levels deep; its sections take turns
              without closing Settings.
            </Text>
            <Text tone="muted" className="mt-3">
              <code>count</code> draws the red number for what waits. <code>variant="destructive"</code> is
              the Sign out row at the end of Settings. The light/dark and collapse controls are one row:
              it rests on the bottom of the rail while the menu is short and scrolls away with a long one;
              on the rail the group holding the current page stays filled. The organisation block shows
              the plan and this month's use of it under the name, as in the app shell, and its switcher
              has two rows of its own under the list (<code>actions</code>).
            </Text>
          </main>
        </div>
      </SidebarProvider>
    </div>
  );
}

/* ------------------------------------------------- atomic-design registry */

type SectionDef = { id: string; label: string; render: () => React.ReactNode };
type GroupDef = { id: string; label: string; icon: React.ReactNode; sections: SectionDef[] };

const GROUPS: GroupDef[] = [
  {
    id: "foundations", label: "Foundations", icon: <Palette />,
    sections: [
      {
        id: "brand", label: "Brand", render: () => (
          <>
            <div className="flex items-end gap-6">
              <Logo size={48} /><Logo size={32} /><Logo size={24} /><Logo size={16} />
            </div>
            <div className="flex items-center gap-3">
              <div className="flex size-14 items-center justify-center rounded-lg bg-primary"><Logo size={32} className="text-primary-foreground" /></div>
              <div className="flex size-14 items-center justify-center rounded-lg bg-foreground"><Logo size={32} className="text-background" /></div>
              <div className="flex size-14 items-center justify-center rounded-lg border border-border"><Logo size={32} /></div>
            </div>
            <Text size="xs" tone="muted" className="w-full">
              `Logo` defaults to `text-primary` — tracks the brand/action color per theme (ink in
              light, amber in dark). Override via `className`.
            </Text>
          </>
        ),
      },
      { id: "brand-marks", label: "Brand marks", render: () => <BrandMarksDemo /> },
      { id: "colors", label: "Colors", render: () => <ColorsSection /> },
      {
        id: "typography", label: "Typography", render: () => (
          <div className="flex w-full max-w-xl flex-col gap-3">
            <Text size="xs" tone="muted">
              Use the <strong>text S/M/L</strong> control (top-right) — one knob (`--font-scale`)
              scales everything and respects your browser font size.
            </Text>
            <H1>H1 — Page title (24)</H1>
            <H2>H2 — Section heading (20)</H2>
            <H3>H3 — Subsection (16, weight-driven)</H3>
            <Text size="lg">Text lg — 18px</Text>
            <Text>Text — body, 14px (default)</Text>
            <Text size="xs" tone="muted">Text xs muted — 12px, captions & meta</Text>
            <Text weight="medium">Text — medium weight for emphasis</Text>
            <Text mono>Text mono — 1234567890 · €1,240.00 (tabular figures)</Text>
            <Separator className="my-1" />
            <Label>Standalone Label</Label>
            <div className="flex h-5 items-center gap-3">
              <Text as="span">Left</Text><Separator orientation="vertical" /><Text as="span">Right</Text>
            </div>
          </div>
        ),
      },
    ],
  },
  {
    id: "atoms", label: "Atoms", icon: <Atom />,
    sections: [
      {
        id: "buttons", label: "Buttons", render: () => (
          <>
            <Button variant="primary">Primary</Button>
            <Button variant="secondary">Secondary</Button>
            <Button variant="destructive">Destructive</Button>
            <Button variant="inverse">Inverse</Button>
            <Button variant="ghost">Ghost</Button>
            <Button variant="link">Link</Button>
            <Button size="sm">Small</Button>
            <Button size="lg">Large</Button>
            <Button size="icon" aria-label="Search"><Search /></Button>
            <Button disabled>Disabled</Button>
            <Button><Save /> With icon</Button>
          </>
        ),
      },
      {
        id: "badges", label: "Badges", render: () => (
          <>
            <Badge>Default</Badge>
            <Badge variant="secondary">Secondary</Badge>
            <Badge variant="success">Success</Badge>
            <Badge variant="warning">Warning</Badge>
            <Badge variant="destructive">Destructive</Badge>
            <Badge variant="outline">Outline</Badge>
          </>
        ),
      },
      {
        id: "action-pills", label: "Action pills", render: () => <ActionPillDemo />,
      },
      {
        id: "avatar", label: "Avatar", render: () => (
          <div className="flex flex-wrap items-center gap-4">
            {["Kamarajura OÜ", "Triiberg AS", "Põhjala Logistika", "Sinilill Kohvik", "Foam Labs"].map((n) => (
              <div key={n} className="flex items-center gap-2">
                <Avatar name={n} colorKey={n} />
                <Text size="sm">{n}</Text>
              </div>
            ))}
            <div className="flex items-center gap-3">
              <Avatar name="Acme" size={20} />
              <Avatar name="Acme" size={28} />
              <Avatar name="Acme" size={40} />
              <Avatar name="Acme" size={56} />
            </div>
          </div>
        ),
      },
      {
        id: "inputs", label: "Inputs & Field", render: () => (
          <div className="grid w-full max-w-2xl gap-4 sm:grid-cols-2">
            <Field label="Email" htmlFor="email" description="We never share it." required>
              <Input id="email" type="email" placeholder="you@trf.is" />
            </Field>
            <Field label="Amount" htmlFor="amount" error="Must be a positive number.">
              <Input id="amount" type="number" defaultValue={-5} />
            </Field>
            <Field label="Due date" htmlFor="due" description="Native date input — calendar icon follows the theme.">
              <Input id="due" type="date" defaultValue="2026-06-09" />
            </Field>
            <Field label="Comment" htmlFor="comment" className="sm:col-span-2">
              <Textarea id="comment" placeholder="Free-text notes…" />
            </Field>
            <SearchInputDemo />
            <QuantityInputDemo />
          </div>
        ),
      },
      {
        id: "copyfield", label: "Copy field", render: () => (
          <div className="grid w-full max-w-2xl gap-3">
            <CopyField value="trf_sk_3f9a2b7c8d1e4f5061728394a5b6c7d8" />
            <CopyField value="https://trf.is/invite/9c1f4e2a-one-time-link" />
            <CopyField value="Invoice #1042" mono={false} />
          </div>
        ),
      },
      {
        id: "choices", label: "Choice controls", render: () => (
          <>
            <label className="flex items-center gap-2 text-sm"><Checkbox defaultChecked /> Send a copy by email</label>
            <label className="flex items-center gap-2 text-sm"><Checkbox checked="indeterminate" aria-label="Partly selected" /> Partly selected</label>
            <label className="flex items-center gap-2 text-sm"><Switch defaultChecked /> Auto-confirm</label>
            <RadioGroup defaultValue="net14" className="gap-2">
              <label className="flex items-center gap-2 text-sm"><RadioGroupItem value="net14" /> Net 14</label>
              <label className="flex items-center gap-2 text-sm"><RadioGroupItem value="net30" /> Net 30</label>
            </RadioGroup>
          </>
        ),
      },
      {
        id: "select", label: "Select", render: () => (
          <div className="flex flex-wrap items-start gap-4">
            <Field label="Document type" htmlFor="doctype" className="w-64">
              <Select defaultValue="invoice">
                <SelectTrigger id="doctype"><SelectValue placeholder="Pick a type…" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="invoice">Invoice</SelectItem>
                  <SelectItem value="offer">Offer</SelectItem>
                  <SelectItem value="waybill">Waybill</SelectItem>
                </SelectContent>
              </Select>
            </Field>
            <SimpleSelectDemo />
          </div>
        ),
      },
      {
        id: "statusbadge", label: "Status badge", render: () => (
          <>
            <StatusBadge tone="neutral">Draft</StatusBadge>
            <StatusBadge tone="info">Confirmed</StatusBadge>
            <StatusBadge tone="success">Paid</StatusBadge>
            <StatusBadge tone="warning">Overdue</StatusBadge>
            <StatusBadge tone="error">Cancelled</StatusBadge>
          </>
        ),
      },
      {
        // Document, payment and credit are three backend fields; the pill shows
        // the one that matters and a rare second line (task #262).
        id: "invoicestatus", label: "Invoice status", render: () => (
          <div className="flex flex-wrap items-start gap-6">
            <InvoiceStatusCell status="draft" />
            <InvoiceStatusCell status="confirmed" paymentStatus="unpaid" dueDate="2099-01-01" />
            <InvoiceStatusCell status="confirmed" paymentStatus="unpaid" dueDate="2020-01-01" />
            <InvoiceStatusCell status="confirmed" paymentStatus="partial" />
            <InvoiceStatusCell status="confirmed" paymentStatus="paid" />
            <InvoiceStatusCell status="confirmed" paymentStatus="paid" creditStatus="credited" creditedAmount="100" />
            <InvoiceStatusCell status="confirmed" paymentStatus="unpaid" dueDate="2099-01-01" creditStatus="partial" creditedAmount="40" />
            <InvoiceStatusCell status="confirmed" isCreditNote paymentStatus="paid" />
            <InvoiceStatusCell status="confirmed" isCreditNote paymentStatus="unpaid" />
            <InvoiceStatusCell status="cancelled" />
          </div>
        ),
      },
      { id: "colorbadge", label: "Color badge", render: () => <ColorBadgeDemo /> },
      { id: "combobox", label: "Combobox", render: () => <ComboboxDemo /> },
      { id: "async-combobox", label: "Async combobox", render: () => <AsyncComboboxDemo /> },
      { id: "entity-combobox", label: "Entity combobox", render: () => <EntityComboboxDemo /> },
      { id: "org-switcher", label: "Org switcher", render: () => <OrgSwitcherDemo /> },
      { id: "org-identity", label: "Org colour + tag", render: () => <OrgIdentityDemo /> },
      { id: "datepicker", label: "Date & time pickers", render: () => <DatePickerDemo /> },
      {
        id: "spinner", label: "Spinner", render: () => (
          <><Spinner size="sm" /><Spinner size="md" /><Spinner size="lg" /></>
        ),
      },
      {
        id: "tooltip", label: "Tooltip", render: () => (
          <Tooltip>
            <TooltipTrigger asChild><Button variant="secondary" size="sm"><Info /> Hover me</Button></TooltipTrigger>
            <TooltipContent>Reference number is optional.</TooltipContent>
          </Tooltip>
        ),
      },
      {
        id: "dropdown", label: "Dropdown menu", render: () => (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="secondary" size="icon" aria-label="Row actions"><MoreHorizontal /></Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="w-48">
              <DropdownMenuLabel>Invoice #1042</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem><Pencil /> Edit <DropdownMenuShortcut>⌘E</DropdownMenuShortcut></DropdownMenuItem>
              <DropdownMenuItem><Copy /> Duplicate</DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem destructive><Trash2 /> Delete</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        ),
      },
    ],
  },
  {
    id: "molecules", label: "Molecules", icon: <Combine />,
    sections: [
      {
        id: "alerts", label: "Alerts", render: () => (
          <div className="flex w-full max-w-xl flex-col gap-3">
            <Alert><Info /><div><AlertTitle>Heads up</AlertTitle><AlertDescription>This invoice has no line items yet.</AlertDescription></div></Alert>
            <Alert variant="destructive"><Trash2 /><div><AlertTitle>Could not save</AlertTitle><AlertDescription>The customer field is required.</AlertDescription></div></Alert>
          </div>
        ),
      },
      {
        id: "toasts", label: "Toasts", render: () => (
          <>
            <Button variant="secondary" onClick={() => toast("Plain message")}>Default</Button>
            <Button variant="secondary" onClick={() => toast.success("Invoice sent")}>Success</Button>
            <Button variant="secondary" onClick={() => toast.error("Could not save", { description: "The customer field is required." })}>Error</Button>
            <Button variant="secondary" onClick={() => toast.warning("Period is closing soon")}>Warning</Button>
            <Button variant="secondary" onClick={() => toast.info("3 rows imported")}>Info</Button>
            <Button variant="secondary" onClick={() => toast.promise(new Promise((resolve) => setTimeout(resolve, 1500)), { loading: "Saving…", success: "Saved", error: "Save failed" })}>Promise</Button>
            <Button variant="secondary" onClick={() => toast("Invoice deleted", { action: { label: "Undo", onClick: () => toast.success("Restored") } })}>With action</Button>
            <Text size="xs" tone="muted" className="w-full">
              One `Toaster` at the app root; fire via `toast.*` from anywhere. Token-bridged
              (colors, Geist, Lucide status icons); theme follows dark mode automatically.
              Replaces react-hot-toast in the apps, repo by repo.
            </Text>
          </>
        ),
      },
      {
        id: "secretreveal", label: "Secret reveal", render: () => (
          <div className="w-full max-w-xl">
            <SecretReveal
              value="trf_sk_3f9a2b7c8d1e4f5061728394a5b6c7d8"
              message="Copy your API key — it won't be shown again"
              onDismiss={() => {}}
            />
          </div>
        ),
      },
      {
        id: "skeleton", label: "Skeleton", render: () => (
          <div className="w-full max-w-sm rounded-lg border border-border p-4">
            <div className="flex items-center gap-3">
              <Skeleton className="size-10 rounded-full" />
              <div className="flex flex-1 flex-col gap-2">
                <Skeleton className="h-3.5 w-2/3" />
                <Skeleton className="h-3 w-1/3" />
              </div>
            </div>
            <Skeleton className="mt-4 h-20 w-full" />
          </div>
        ),
      },
      {
        id: "states", label: "Empty & Loading", render: () => (
          <>
            <LoadingState className="w-64 rounded-lg border border-border" />
            <EmptyState
              className="w-72"
              icon={<Inbox />}
              title="No invoices yet"
              description="Create your first invoice to get started."
              action={<Button size="sm">New invoice</Button>}
            />
          </>
        ),
      },
      {
        id: "infogrid", label: "Info grid", render: () => (
          <div className="w-full max-w-lg rounded-lg border border-border p-5">
            <InfoGrid columns={2}>
              <InfoField label="Customer">Triiberg AS</InfoField>
              <InfoField label="Status"><Badge variant="success">Paid</Badge></InfoField>
              <InfoField label="Issued">2026-05-14</InfoField>
              <InfoField label="Due">2026-05-28</InfoField>
              <InfoField label="Reference">INV-1042</InfoField>
              <InfoField label="Payable"><Text mono>€1,240.00</Text></InfoField>
            </InfoGrid>
          </div>
        ),
      },
      {
        id: "chat", label: "Chat messages", render: () => (
          <Stack gap={4} className="w-full max-w-2xl">
            <ChatMessage role="user">How do I file a VAT return?</ChatMessage>
            <ChatMessage role="assistant" plain>
              <Markdown>{"The return is due on the **20th** of the following month.\n\n1. Close the period.\n2. Check the report.\n3. File it."}</Markdown>
            </ChatMessage>
            <ChatMessage role="assistant" plain>
              <TypingIndicator label="Thinking…" />
            </ChatMessage>
            <ChatMessage role="assistant" className="flex flex-col gap-2">
              <Text weight="semibold">Approval required</Text>
              <Text size="xs" tone="muted">A card that asks the person to act keeps its frame.</Text>
              <div className="flex gap-2">
                <Button size="sm">Approve</Button>
                <Button size="sm" variant="secondary">Reject</Button>
              </div>
            </ChatMessage>
          </Stack>
        ),
      },
      { id: "markdown", label: "Markdown", render: () => <MarkdownDemo /> },
      { id: "markdown-editor", label: "Markdown editor", render: () => <MarkdownEditorDemo /> },
      { id: "board", label: "Board", render: () => <BoardDemo /> },
      { id: "multi-select", label: "Multi select", render: () => <MultiSelectDemo /> },
      { id: "radiocard", label: "Radio card", render: () => <RadioCardDemo /> },
      { id: "palette-picker", label: "Palette picker", render: () => <PalettePickerDemo /> },
      { id: "stepcard", label: "Step card", render: () => <StepCardDemo /> },
      { id: "focus-layout", label: "Focus layout", render: () => <FocusLayoutDemo /> },
      { id: "step-progress", label: "Step progress", render: () => <StepProgressDemo /> },
      { id: "countdown-button", label: "Countdown button", render: () => <CountdownButtonDemo /> },
      { id: "segmented-control", label: "Segmented control", render: () => <SegmentedControlDemo /> },
      { id: "setup-checklist", label: "Setup checklist, progress ring", render: () => <SetupChecklistDemo /> },
      { id: "plan-card", label: "Plan card, add-on row", render: () => <PlanCardDemo /> },
      { id: "iban-image", label: "IBAN input, image upload", render: () => <IbanInputDemo /> },
      { id: "file-drop-row", label: "File drop row", render: () => <FileDropRowDemo /> },
      { id: "dashboard-primitives", label: "Dashboard primitives", render: () => <DashboardPrimitivesDemo /> },
      { id: "scrollbars", label: "Scrollbars", render: () => <ScrollbarsDemo /> },
      { id: "attachment", label: "Attachment", render: () => <AttachmentDemo /> },
      { id: "attachment-dropzone", label: "Attachment dropzone", render: () => <AttachmentDropzoneDemo /> },
      {
        id: "tabs", label: "Tabs", render: () => (
          <Tabs defaultValue="overview" className="w-full max-w-md">
            <TabsList>
              <TabsTrigger value="overview">Overview</TabsTrigger>
              <TabsTrigger value="lines">Line items</TabsTrigger>
              <TabsTrigger value="history">History</TabsTrigger>
            </TabsList>
            <TabsContent value="overview"><Text tone="muted">Invoice summary, customer, totals.</Text></TabsContent>
            <TabsContent value="lines"><Text tone="muted">The editable line items table.</Text></TabsContent>
            <TabsContent value="history"><Text tone="muted">Status changes and audit trail.</Text></TabsContent>
          </Tabs>
        ),
      },
      {
        id: "card", label: "Card & Dialog", render: () => (
          <Card className="w-full max-w-sm">
            <CardHeader><CardTitle>Invoice #1042</CardTitle><CardDescription>Confirmed · 100 Meedia Brändi OÜ</CardDescription></CardHeader>
            <CardContent>
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Payable</span>
                <span className="font-mono font-medium tabular-nums">€1,240.00</span>
              </div>
              <Separator className="my-3" />
              <Badge variant="success">Paid</Badge>
            </CardContent>
            <CardFooter className="justify-end gap-2">
              <Dialog>
                <DialogTrigger asChild><Button variant="destructive" size="sm"><Trash2 /> Cancel</Button></DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Cancel invoice #1042?</DialogTitle>
                    <DialogDescription>This action cannot be undone. Focus is trapped here; press Esc to close.</DialogDescription>
                  </DialogHeader>
                  <DialogFooter>
                    <DialogClose asChild><Button variant="secondary">Keep it</Button></DialogClose>
                    <DialogClose asChild><Button variant="destructive">Yes, cancel</Button></DialogClose>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
              <Button size="sm">View</Button>
            </CardFooter>
          </Card>
        ),
      },
      { id: "confirm", label: "Confirm dialog", render: () => <ConfirmDialogDemo /> },
      { id: "record-header", label: "Record header", render: () => <RecordHeaderDemo /> },
      { id: "floating-window", label: "Floating window", render: () => <FloatingWindowDemo /> },
    ],
  },
  {
    id: "organisms", label: "Organisms", icon: <Layers />,
    sections: [
      {
        id: "layout", label: "Layout & page", render: () => (
          <div className="flex w-full flex-col gap-5">
            <div className="rounded-lg border border-border p-4">
              <PageHeader
                title="Invoices"
                description="Sales documents for this organisation."
                actions={<><Button variant="secondary" size="sm">Export</Button><Button size="sm">New invoice</Button></>}
              />
              <Text size="xs" tone="muted">↑ `PageHeader` — title · description · actions</Text>
            </div>
            <div className="rounded-lg border border-border p-4">
              <Row gap={3}>
                <Button variant="secondary" size="sm">Back</Button>
                <Grow><Input placeholder="Grow fills the remaining space" /></Grow>
                <Button size="sm">Save</Button>
              </Row>
              <Text size="xs" tone="muted" className="mt-2">↑ `Row` with a `Grow` in the middle</Text>
            </div>
            <div className="rounded-lg border border-border p-4">
              <Stack gap={2}>
                <div className="rounded-md bg-muted px-3 py-2 text-sm">Stack item 1</div>
                <div className="rounded-md bg-muted px-3 py-2 text-sm">Stack item 2</div>
                <div className="rounded-md bg-muted px-3 py-2 text-sm">Stack item 3</div>
              </Stack>
              <Text size="xs" tone="muted" className="mt-2">↑ `Stack` — vertical, even gap. `Page` wraps it in a centered, width-capped container.</Text>
            </div>
          </div>
        ),
      },
      {
        id: "table", label: "Table (primitive)", render: () => (
          <div className="w-full max-w-md overflow-hidden rounded-lg border border-border">
            <Table>
              <TableHeader><TableRow><TableHead>Line</TableHead><TableHead className="text-right">Amount</TableHead></TableRow></TableHeader>
              <TableBody>
                <TableRow><TableCell>Net</TableCell><TableCell className="text-right font-mono tabular-nums">€1,000.00</TableCell></TableRow>
                <TableRow><TableCell>VAT 22%</TableCell><TableCell className="text-right font-mono tabular-nums">€220.00</TableCell></TableRow>
              </TableBody>
              <TableFooter><TableRow><TableCell>Total</TableCell><TableCell className="text-right font-mono tabular-nums">€1,220.00</TableCell></TableRow></TableFooter>
            </Table>
          </div>
        ),
      },
      {
        id: "statement-table", label: "Statement table", render: () => <StatementTableDemo />,
      },
      {
        id: "editable-grid", label: "Editable grid", render: () => <EditableGridDemo />,
      },
      {
        id: "line-items", label: "Line items", render: () => <LineItemsDemo />,
      },
      {
        id: "column-layout", label: "Column layout (resize, reorder, remember)", render: () => <ColumnLayoutDemo />,
      },
      {
        id: "tablecard", label: "Table card", render: () => (
          <TableCard
            className="w-full max-w-md"
            title="Recent invoices"
            actions={<Button size="sm" variant="secondary">Export</Button>}
            footer={<Text size="xs" tone="muted">3 documents</Text>}
          >
            <Table>
              <TableHeader><TableRow><TableHead>Number</TableHead><TableHead className="text-right">Total</TableHead></TableRow></TableHeader>
              <TableBody>
                <TableRow><TableCell>1042</TableCell><TableCell className="text-right font-mono tabular-nums">€1,240.00</TableCell></TableRow>
                <TableRow><TableCell>1041</TableCell><TableCell className="text-right font-mono tabular-nums">€380.50</TableCell></TableRow>
                <TableRow><TableCell>1040</TableCell><TableCell className="text-right font-mono tabular-nums">€96.00</TableCell></TableRow>
              </TableBody>
            </Table>
          </TableCard>
        ),
      },
      { id: "datatable", label: "DataTable", render: () => <InvoiceTable /> },
      { id: "server-datatable", label: "ServerDataTable", render: () => <ServerDataTableDemo /> },
      { id: "gallery-view", label: "Gallery / card view", render: () => <GalleryViewDemo /> },
      { id: "editable-datatable", label: "Editable data table", render: () => <EditableDataTableDemo /> },
      { id: "row-edit-modal", label: "Row edit modal", render: () => <RowEditModalDemo /> },
      { id: "record-payment-dialog", label: "Record payment dialog", render: () => <RecordPaymentDialogDemo /> },
      { id: "chart", label: "Chart", render: () => <ChartDemo /> },
      { id: "sidebar", label: "App shell / Sidebar", render: () => <SidebarDemo /> },
      { id: "sidebar-grouped", label: "App shell / Grouped menu", render: () => <GroupedSidebarDemo /> },
    ],
  },
];

/* ------------------------------------------------------------------ app */

const THEME_OPTIONS = [
  { value: "default", label: "Default" },
  { value: "trivis", label: "Trivis" },
  { value: "neutral", label: "Neutral" },
  { value: "amber", label: "Amber" },
  { value: "coffee", label: "Coffee" },
  { value: "claude", label: "Claude" },
  { value: "tangerine", label: "Tangerine" },
  { value: "sky", label: "Sky" },
  { value: "mars", label: "Mars" },
  { value: "disco", label: "Disco" },
  { value: "modern", label: "Modern" },
];

function ThemeToggle({ dark, onToggle }: { dark: boolean; onToggle: () => void }) {
  const { collapsed } = useSidebar();
  return (
    <div
      className={cn(
        "flex items-center overflow-hidden transition-[max-width,opacity] duration-200",
        collapsed ? "max-w-0 opacity-0" : "max-w-[100px] opacity-100"
      )}
    >
      <Button variant="ghost" size="icon" onClick={onToggle} title="Toggle theme" aria-label="Toggle theme">
        {dark ? <Sun /> : <Moon />}
      </Button>
    </div>
  );
}

/* ------------------------------------------------------------- nav search */

const normalize = (s: string) =>
  s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

type SearchHit = { section: SectionDef; group: GroupDef };

/** Match a query against "<section label> <group label>", diacritic-stripped. */
function searchSections(query: string): SearchHit[] {
  const q = normalize(query.trim());
  if (!q) return [];
  const hits: SearchHit[] = [];
  for (const group of GROUPS)
    for (const section of group.sections)
      if (normalize(`${section.label} ${group.label}`).includes(q)) hits.push({ section, group });
  return hits;
}

/** Filter box at the top of the nav. On the collapsed rail it becomes an icon
 * button that expands the rail and focuses the input (mirrors the app shell). */
function SidebarSearchBox({ query, setQuery, onPick }: {
  query: string;
  setQuery: (v: string) => void;
  onPick: (id: string) => void;
}) {
  const { collapsed, setCollapsed } = useSidebar();
  const inputRef = useRef<HTMLInputElement>(null);
  if (collapsed) {
    return (
      <div className="flex justify-center px-2 pb-1">
        <Button
          variant="ghost"
          size="icon"
          aria-label="Search sections"
          title="Search sections"
          className="size-8 text-muted-foreground hover:text-foreground"
          onClick={() => {
            setCollapsed(false);
            window.setTimeout(() => inputRef.current?.focus(), 320); // after the width transition
          }}
        >
          <Search />
        </Button>
      </div>
    );
  }
  return (
    <div className="px-2 pb-1">
      <SearchInput
        ref={inputRef}
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        onClear={() => setQuery("")}
        onKeyDown={(e) => {
          if (e.key === "Escape") setQuery("");
          if (e.key === "Enter") {
            const first = searchSections(query)[0];
            if (first) onPick(first.section.id);
          }
        }}
        placeholder="Search…"
        aria-label="Search sections"
        className="h-9"
      />
    </div>
  );
}

export function App() {
  const [dark, setDark] = useState(false);
  const demoTheme = useMemo(() => ({ dark, toggle: () => setDark((d) => !d) }), [dark]);
  // "trivis" = the default brand theme (base :root/.dark, no class). Other values add a theme-* class.
  // Default is the localhost theme (as in app-shell); deployed demos open on Trivis.
  const [theme, setTheme] = useState(() => (window.location.hostname === "localhost" ? "default" : "trivis"));
  const [radius, setRadius] = useState(8);
  const [textSize, setTextSize] = useState<SizeBracket>("M");
  // Deep-linkable sections: /#<section-id> opens that section (falls back to Buttons).
  const [active, setActive] = useState(() => window.location.hash.slice(1) || "buttons");
  const [query, setQuery] = useState("");

  useEffect(() => { document.documentElement.classList.toggle("dark", dark); }, [dark]);
  // The demo has no AppShell at its root, so it installs the scrollbar activity mark itself.
  useScrollbarActivity();
  useEffect(() => {
    const el = document.documentElement;
    [...el.classList].filter((c) => c.startsWith("theme-")).forEach((c) => el.classList.remove(c));
    if (theme && theme !== "trivis") el.classList.add(`theme-${theme}`);
  }, [theme]);
  useEffect(() => { document.documentElement.style.setProperty("--radius", `${radius}px`); }, [radius]);
  useEffect(() => { document.documentElement.style.setProperty("--font-scale", String(FONT_SCALE[textSize])); }, [textSize]);

  const activeSection = useMemo(() => {
    for (const g of GROUPS) for (const s of g.sections) if (s.id === active) return s;
    return GROUPS[0].sections[0];
  }, [active]);

  const hits = useMemo(() => searchSections(query), [query]);
  const pickSection = (id: string) => { setActive(id); setQuery(""); };

  // Publish the top bar's height as --trf-topbar-h, as @trf/app-shell does, so
  // page-mode table headers (stickyHeader="page") stick right under it.
  const topBarRef = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const el = topBarRef.current;
    if (!el) return;
    const publish = () => document.documentElement.style.setProperty("--trf-topbar-h", `${el.offsetHeight}px`);
    publish();
    const ro = new ResizeObserver(publish);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  return (
    <DemoThemeContext.Provider value={demoTheme}>
    <TooltipProvider delayDuration={200}>
      <AppShell
        defaultOpenGroups={GROUPS.map((g) => g.id)}
        sidebar={
          <Sidebar>
            <SidebarHeader><SidebarBrand label="trf-ui2" version={__UI2_VERSION__} /></SidebarHeader>
            <SidebarContent>
              <SidebarSearchBox query={query} setQuery={setQuery} onPick={pickSection} />
              {query.trim() ? (
                <SidebarMenu>
                  {hits.length === 0 ? (
                    <Text size="sm" tone="muted" className="px-3 py-2">No matches</Text>
                  ) : (
                    hits.map(({ section, group }) => (
                      <SidebarMenuItem key={section.id}>
                        <SidebarMenuButton isActive={active === section.id} onClick={() => pickSection(section.id)}>
                          <span className="flex min-w-0 flex-1 items-baseline justify-between gap-2">
                            <span className="truncate">{section.label}</span>
                            <span className="shrink-0 text-xs text-muted-foreground">{group.label}</span>
                          </span>
                        </SidebarMenuButton>
                      </SidebarMenuItem>
                    ))
                  )}
                </SidebarMenu>
              ) : (
                <SidebarMenu>
                  {GROUPS.map((g) => (
                    <SidebarMenuItem key={g.id}>
                      <SidebarMenuButton groupId={g.id} icon={g.icon} tooltip={g.label}>{g.label}</SidebarMenuButton>
                      <SidebarMenuSub groupId={g.id}>
                        {g.sections.map((s) => (
                          <SidebarMenuItem key={s.id}>
                            <SidebarMenuButton isActive={active === s.id} onClick={() => setActive(s.id)}>{s.label}</SidebarMenuButton>
                          </SidebarMenuItem>
                        ))}
                      </SidebarMenuSub>
                    </SidebarMenuItem>
                  ))}
                </SidebarMenu>
              )}
            </SidebarContent>
            <SidebarFooter>
              <ThemeToggle dark={dark} onToggle={() => setDark((d) => !d)} />
              <SidebarTrigger />
            </SidebarFooter>
          </Sidebar>
        }
      >
        {/* Top bar */}
        <div ref={topBarRef} className="sticky top-0 z-30 flex items-center justify-between gap-4 border-b border-border bg-background/80 px-6 py-3 backdrop-blur">
          <div className="flex items-baseline gap-2">
            <H2>{activeSection.label}</H2>
            <Text size="xs" tone="muted">kitchen sink</Text>
          </div>
          <div className="flex items-center gap-4">
            <label className="flex items-center gap-2 text-sm text-muted-foreground">
              theme
              <Select value={theme} onValueChange={setTheme}>
                <SelectTrigger className="w-52">
                  <div className="flex items-center gap-2">
                    <PaletteSwatches palette={theme} dark={dark} />
                    {THEME_OPTIONS.find((t) => t.value === theme)?.label}
                  </div>
                </SelectTrigger>
                <SelectContent>
                  {THEME_OPTIONS.map((t) => (
                    <SelectItem key={t.value} value={t.value}>
                      <span className="flex items-center gap-2">
                        <PaletteSwatches palette={t.value} dark={dark} />
                        {t.label}
                      </span>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </label>
            <div className="flex items-center gap-1 text-sm text-muted-foreground">
              text
              {(Object.keys(FONT_SCALE) as SizeBracket[]).map((b) => (
                <Button key={b} variant={textSize === b ? "primary" : "secondary"} size="sm" onClick={() => setTextSize(b)}>{b}</Button>
              ))}
            </div>
            <label className="flex items-center gap-2 text-sm text-muted-foreground">
              radius {radius}px
              <input type="range" min={0} max={20} value={radius} onChange={(e) => setRadius(Number(e.target.value))} />
            </label>
          </div>
        </div>

        {/* Active section. The ServerDataTable section runs full-bleed to show a
            genuine full-width table (real apps get this from their AppLayout). */}
        {activeSection.id === "server-datatable" ? (
          <div className="w-full px-6 py-8">{activeSection.render()}</div>
        ) : (
          <div className="w-full max-w-5xl px-6 py-8">
            <div className="flex flex-wrap items-start gap-4">{activeSection.render()}</div>
          </div>
        )}
      </AppShell>
      <Toaster />
    </TooltipProvider>
    </DemoThemeContext.Provider>
  );
}
