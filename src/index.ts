// @trf/ui2 — public API barrel.
// Consumed as raw .tsx via `github:Trivis-AI/trf-ui2#master` (no build step).
// NOTE: this barrel is required because trf-ui2 is consumed as a package.

// Utils
export { cn } from "./lib/utils";
// UI text: the app plugs its translations in once (setTranslate); components call tr().
export { setTranslate, tr } from "./lib/i18n";
export type { Translate } from "./lib/i18n";
export { isAllowedImageSrc, imageHost } from "./lib/image-src";
export {
  setDateTimeLocale,
  getDateTimeLocale,
  useDateTimeLocale,
  dateTimeLocaleFromToken,
  setDateTimePrefs,
  getDateTimePrefs,
  useDateTimePrefs,
  dateTimePrefsFromToken,
  DATE_FORMAT_PRESETS,
  TIME_FORMAT_PRESETS,
  toDate,
  formatDate,
  formatTime,
  formatDateTime,
  formatMonth,
} from "./lib/datetime";
export type { DateTimePrefs, DateFormatPreset, TimeFormatPreset } from "./lib/datetime";

// --- Brand ---
export { Logo } from "./components/logo";
export type { LogoProps } from "./components/logo";
// Third-party brand marks (Apple, Google, …) — shared across services, see src/assets/README.md.
export { BrandMark, AppleMark, GoogleMark, BRAND_MARKS } from "./components/brand-mark";
export type { BrandMarkProps, BrandMarkName } from "./components/brand-mark";

// --- App shell & sidebar ---
export {
  AppShell,
  Sidebar,
  SidebarProvider,
  SidebarHeader,
  SidebarContent,
  SidebarFooter,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarMenuSub,
  SidebarTrigger,
  SidebarMobileTrigger,
  SidebarInset,
  useSidebar,
  // Rail geometry (CSS px): default, bounds and snap of the resizable sidebar, the icon rail.
  SIDEBAR_DEFAULT_WIDTH,
  SIDEBAR_MIN_WIDTH,
  SIDEBAR_MAX_WIDTH,
  SIDEBAR_ICON_WIDTH,
  SIDEBAR_SNAP_WIDTH,
  clampSidebarWidth,
  // The grouped menu's colours (tokens.css, --menu-*).
  SIDEBAR_COLORS,
  asSidebarColor,
} from "./components/sidebar";
export type {
  AppShellProps,
  SidebarProviderProps,
  SidebarMenuItemProps,
  SidebarColor,
  SidebarColorInput,
  SidebarMenuButtonProps,
} from "./components/sidebar";

// --- Typography ---
export { H1, H2, H3, Text } from "./components/typography";
export type { HeadingProps, TextProps } from "./components/typography";

// --- Layout & page scaffolding ---
export { Stack } from "./components/stack";
export type { StackProps } from "./components/stack";
export { Row, Grow } from "./components/row";
export type { RowProps } from "./components/row";
export { Page, PageHeader } from "./components/page";
export type { PageProps, PageSize, PageHeaderProps } from "./components/page";
export { RecordHeader } from "./components/record-header";
export { SelectionBar, SelectionBarGroup, SelectionBarAction, SelectionBarFacts } from "./components/selection-bar";
export type { SelectionBarProps, SelectionBarActionProps, SelectionFact } from "./components/selection-bar";
export type { RecordHeaderProps, RecordFact } from "./components/record-header";

// Primitives
export { Button, buttonVariants } from "./components/ui/button";
export type { ButtonProps, ButtonVariant, ButtonSize } from "./components/ui/button";

export { Badge, badgeVariants } from "./components/ui/badge";
export type { BadgeProps, BadgeVariant } from "./components/ui/badge";

export { StatusBadge, statusVariants } from "./components/ui/status-badge";
export type { StatusBadgeProps, StatusTone } from "./components/ui/status-badge";
export { ColorBadge, colorBadgeVariants, SWATCH_COLORS, asSwatchColor, swatchFill } from "./components/ui/color-badge";
export type { ColorBadgeProps, SwatchColor, SwatchColorInput } from "./components/ui/color-badge";
export { ColorSwatchPicker } from "./components/color-swatch-picker";
export type { ColorSwatchPickerProps } from "./components/color-swatch-picker";

export { ActionPill, actionPillVariants } from "./components/ui/action-pill";
export type { ActionPillProps, ActionPillVariant } from "./components/ui/action-pill";

export { Input } from "./components/ui/input";
export type { InputProps } from "./components/ui/input";
export { SearchInput } from "./components/ui/search-input";
export type { SearchInputProps } from "./components/ui/search-input";

export { Textarea } from "./components/ui/textarea";
export type { TextareaProps } from "./components/ui/textarea";

export { Label } from "./components/ui/label";

export { Field } from "./components/ui/field";
export type { FieldProps } from "./components/ui/field";

export {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from "./components/ui/card";

export { TableCard } from "./components/ui/table-card";
export type { TableCardProps } from "./components/ui/table-card";

export {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  ChartLegend,
  ChartLegendContent,
  ChartStyle,
  useChart,
} from "./components/ui/chart";
export type { ChartConfig } from "./components/ui/chart";

export { RadioCard } from "./components/ui/radio-card";
export type { RadioCardProps } from "./components/ui/radio-card";

export { Spinner } from "./components/ui/spinner";
export type { SpinnerProps, SpinnerSize } from "./components/ui/spinner";

export { Toaster, toast } from "./components/ui/sonner";
export type { ToasterProps } from "./components/ui/sonner";

export { Separator } from "./components/ui/separator";

export {
  Dialog,
  DialogTrigger,
  DialogClose,
  DialogPortal,
  DialogOverlay,
  DialogContent,
  DialogHeader,
  DialogFooter,
  DialogTitle,
  DialogDescription,
} from "./components/ui/dialog";

export {
  FloatingWindow,
  FloatingWindowTrigger,
  FloatingWindowClose,
  FloatingWindowPortal,
  FloatingWindowContent,
  FloatingWindowHeader,
  FloatingWindowTitle,
} from "./components/ui/floating-window";

// --- Phase 2: forms & feedback ---

export { Checkbox } from "./components/ui/checkbox";
export { Collapsible } from "./components/ui/collapsible";
export type { CollapsibleProps } from "./components/ui/collapsible";
export { Switch } from "./components/ui/switch";
export { RadioGroup, RadioGroupItem } from "./components/ui/radio-group";

export {
  Tooltip,
  TooltipTrigger,
  TooltipContent,
  TooltipProvider,
} from "./components/ui/tooltip";

export {
  Select,
  SelectGroup,
  SelectValue,
  SelectTrigger,
  SelectContent,
  SelectLabel,
  SelectItem,
  SelectSeparator,
} from "./components/ui/select";

export {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuCheckboxItem,
  DropdownMenuRadioItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuGroup,
  DropdownMenuPortal,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuRadioGroup,
} from "./components/ui/dropdown-menu";

export { Tabs, TabsList, TabsTrigger, TabsContent } from "./components/ui/tabs";

export { Popover, PopoverTrigger, PopoverContent, PopoverAnchor } from "./components/ui/popover";

export {
  Command,
  CommandInput,
  CommandList,
  CommandEmpty,
  CommandGroup,
  CommandItem,
  CommandSeparator,
} from "./components/ui/command";

export { SimpleSelect } from "./components/simple-select";
export type { SimpleSelectProps, SimpleSelectOption } from "./components/simple-select";

export { Combobox } from "./components/combobox";
export type { ComboboxProps, ComboboxOption, ComboboxPreset } from "./components/combobox";

export { AsyncCombobox } from "./components/async-combobox";
export type { AsyncComboboxProps } from "./components/async-combobox";

export { EntityCombobox } from "./components/entity-combobox";
export type { EntityComboboxProps, EntityComboboxItem } from "./components/entity-combobox";

export { OrgSwitcher } from "./components/org-switcher";
export type { OrgSwitcherProps, OrgSwitcherOrg, OrgSwitcherAction } from "./components/org-switcher";
export { PalettePicker, PaletteSwatches } from "./components/palette-picker";
export type { PalettePickerProps, PaletteSwatchesProps, PaletteOption } from "./components/palette-picker";

export { Calendar } from "./components/ui/calendar";
export type { CalendarProps } from "./components/ui/calendar";

export {
  DatePicker,
  DATE_RANGE_PRESET_IDS,
  isDateRangePresetId,
  dateRangePresetBounds,
} from "./components/date-picker";
export type {
  DatePickerProps,
  SingleDatePickerProps,
  RangeDatePickerProps,
  DateRange,
  DateRangePreset,
  DateRangePresetId,
  Matcher,
} from "./components/date-picker";

export { MonthPicker } from "./components/month-picker";
export type { MonthPickerProps } from "./components/month-picker";

export { DateTimePicker } from "./components/date-time-picker";
export type { DateTimePickerProps } from "./components/date-time-picker";

export { Alert, AlertTitle, AlertDescription, alertVariants } from "./components/ui/alert";
export type { AlertProps, AlertVariant } from "./components/ui/alert";

export { ConfirmDialog, useConfirm } from "./components/ui/confirm-dialog";
export type { ConfirmDialogProps, ConfirmOptions } from "./components/ui/confirm-dialog";

export { StepCard } from "./components/step-card";
export type { StepCardProps } from "./components/step-card";

// Focus flows: a page for one task without the shell (first-run setup, a payment).
export { FocusLayout, FocusLayoutChip } from "./components/focus-layout";
export type { FocusLayoutProps, FocusLayoutChipProps } from "./components/focus-layout";
export { StepProgress } from "./components/step-progress";
export type { StepProgressProps, StepProgressStep } from "./components/step-progress";
export { CountdownButton } from "./components/countdown-button";
export type { CountdownButtonProps } from "./components/countdown-button";
export { SegmentedControl } from "./components/segmented-control";
export type { SegmentedControlProps, SegmentedControlOption } from "./components/segmented-control";
export { ProgressRing } from "./components/progress-ring";
export type { ProgressRingProps } from "./components/progress-ring";
export { SetupChecklist, SetupChecklistGroup, SetupChecklistItem, SetupChecklistDone } from "./components/setup-checklist";
export type { SetupChecklistProps, SetupChecklistGroupProps, SetupChecklistItemProps, SetupChecklistDoneProps } from "./components/setup-checklist";
export { PlanCard } from "./components/plan-card";
export type { PlanCardProps } from "./components/plan-card";
export { AddOnRow } from "./components/add-on-row";
export type { AddOnRowProps } from "./components/add-on-row";
export { IbanInput, isValidIban, isFullLengthIban, formatIban, normalizeIban } from "./components/iban-input";
export type { IbanInputProps } from "./components/iban-input";
export { ImageUpload } from "./components/image-upload";
export type { ImageUploadProps } from "./components/image-upload";

export { InfoGrid, InfoField } from "./components/info-grid";
export type { InfoGridProps, InfoFieldProps } from "./components/info-grid";

export { EmptyState } from "./components/empty-state";
export type { EmptyStateProps } from "./components/empty-state";

export { StatTile } from "./components/stat-tile";
export type { StatTileProps } from "./components/stat-tile";
export { CountRow } from "./components/count-row";
export type { CountRowProps } from "./components/count-row";
export { DeadlineItem } from "./components/deadline-item";
export type { DeadlineItemProps } from "./components/deadline-item";
export { Meter } from "./components/meter";
export type { MeterProps } from "./components/meter";

export { LoadingState } from "./components/loading-state";
export type { LoadingStateProps } from "./components/loading-state";

// --- Chat / AI conversation ---
export { ChatMessage, chatMessageVariants } from "./components/chat-message";
export type { ChatMessageProps, ChatMessageRole } from "./components/chat-message";
export { TypingIndicator } from "./components/typing-indicator";
export type { TypingIndicatorProps } from "./components/typing-indicator";
export { ChatComposer } from "./components/chat-composer";
export type { ChatComposerProps } from "./components/chat-composer";
export { Markdown } from "./components/markdown";
export type { MarkdownProps } from "./components/markdown";

export { Avatar, AVATAR_COLORS, asAvatarColor, avatarHue } from "./components/avatar";
export type { AvatarProps, AvatarColor, AvatarColorInput } from "./components/avatar";

export { OrgTag } from "./components/org-tag";
export type { OrgTagProps } from "./components/org-tag";

export { AvatarColorPicker } from "./components/avatar-color-picker";
export type { AvatarColorPickerProps } from "./components/avatar-color-picker";

export { Skeleton } from "./components/ui/skeleton";

// --- Attachments ---
export {
  Attachment,
  AttachmentMedia,
  AttachmentContent,
  AttachmentTitle,
  AttachmentDescription,
  AttachmentActions,
  AttachmentAction,
  AttachmentTrigger,
  AttachmentGroup,
  attachmentVariants,
  attachmentMediaVariants,
} from "./components/ui/attachment";
export type {
  AttachmentProps,
  AttachmentSize,
  AttachmentOrientation,
  AttachmentState,
  AttachmentMediaProps,
  AttachmentTriggerProps,
} from "./components/ui/attachment";

export { useFileDrop } from "./hooks/useFileDrop";
export type { UseFileDropOptions, UseFileDropResult } from "./hooks/useFileDrop";

// --- Attention: audible alerts, tab badge, desktop notifications ---
export { useTabAlert } from "./hooks/useTabAlert";
export type { TabAlertOptions } from "./hooks/useTabAlert";
export { useDesktopAlert } from "./hooks/useDesktopAlert";
export type { DesktopAlertOptions, DesktopAlertState } from "./hooks/useDesktopAlert";
// Glow a detail-page value that changed because of somebody else's write; the
// table counterpart is ServerDataTable's `liveChange` prop.
export { useChangeHighlight } from "./hooks/useChangeHighlight";
// Marks a scrolling box while it scrolls so the thin scrollbar in tokens.css shows its
// thumb; AppShell installs it, pages without the shell call it once near their root.
export { useScrollbarActivity, installScrollbarActivity } from "./hooks/useScrollbarActivity";
// The cursor goes to a page's main field when the page opens (a list's search, a prompt);
// TablePage does it for its search, the shell's menu search is the fallback.
export { usePageFocus, canTakePageFocus, FOCUS_FALLBACK_ATTR } from "./hooks/usePageFocus";

export { FileDropRow } from "./components/file-drop-row";
export type { FileDropRowProps } from "./components/file-drop-row";
export { AttachmentDropzone } from "./components/attachment-dropzone";
export type { AttachmentDropzoneProps, AttachmentDropzoneFile } from "./components/attachment-dropzone";

export { QuantityInput } from "./components/quantity-input";
export type { QuantityInputProps, QuantityInputUnit } from "./components/quantity-input";

// --- Copy & secrets ---
export { CopyField } from "./components/copy-field";
export type { CopyFieldProps } from "./components/copy-field";

export { SecretReveal } from "./components/secret-reveal";
export type { SecretRevealProps } from "./components/secret-reveal";

// --- Tables ---

// Low-level primitives (dependency-free) — for simple/static tables.
export {
  Table,
  TableHeader,
  TableBody,
  TableFooter,
  TableRow,
  TableHead,
  TableCell,
  TableCaption,
  type TableProps,
  type TableHeadProps,
  type TableCellProps,
} from "./components/ui/table";
// A table's column order, visibility and dragged widths, remembered per browser.
export { useColumnLayout, loadColumnLayout, saveColumnLayout, clearColumnLayout } from "./hooks/useColumnLayout";
export type { ColumnLayout, ColumnLayoutState, ColumnLayoutDefaults } from "./hooks/useColumnLayout";

// Financial statement renderer (balance sheet / income statement).
export { StatementTable } from "./components/statement-table";
export type { StatementTableProps, StatementRow } from "./components/statement-table";

export { AccountDetailPanel, accountDetailRange } from "./components/account-detail-panel";
export type {
  AccountDetailPanelProps,
  AccountDetailTarget,
  AccountDetailColumn,
  AccountDetailRow,
  AccountDetailSummary,
  AccountDetailResponse,
} from "./components/account-detail-panel";

// Spreadsheet-style editable grid — inline cell editing, add/remove rows & columns.
export { EditableGrid } from "./components/editable-grid";
export type {
  EditableGridProps,
  EditableGridColumn,
  EditableGridRow,
  EditableGridDataType,
} from "./components/editable-grid";

// TanStack-powered DataTable — sort, filter, column reorder, inline edit.
export { DataTable } from "./components/data-table";
export type { DataTableProps } from "./components/data-table";

// Generic "edit one record" modal — schema-ish fields over Dialog + Field.
export { RowEditModal } from "./components/row-edit-modal";
export type {
  RowEditModalProps,
  RowEditField,
  RowEditFieldType,
  RowEditFieldOption,
} from "./components/row-edit-modal";
// Settle a document where the user is already standing, instead of sending them
// to the Payments app to finish the job.
export { RecordPaymentDialog } from "./components/record-payment-dialog";
export type {
  RecordPaymentDialogProps,
  RecordPaymentDialogLabels,
  RecordPaymentSubmit,
  PaymentAccountOption,
} from "./components/record-payment-dialog";
// Re-exported so apps type their columns without importing @tanstack/react-table directly.
// (TanStack's `Row` is aliased to avoid colliding with the layout `Row` component.)
export type { ColumnDef, CellContext, Row as DataTableRow } from "@tanstack/react-table";

// --- Server-driven table infra ---
// The controlled ServerDataTable, the TablePage full-width organism, the
// useTableQuery state hook + URL-state adapter, the toolbar drop-ins
// (TableSearch / TableColumnOptions / TablePagination / TableFilterBar), the
// header progress line, the shared TableView core, and the standard cell
// renderers (StatusCell, MoneyCell, MonoCell, DateCell, TextCell, IconCell,
// BooleanCell, MeterCell, BadgeListCell, LinkCell, ActionsCell, AvatarCell,
// ThumbnailCell, CellHoverCard). See src/components/table/index.ts.
export { MultiSelect } from "./components/multi-select";
export type { MultiSelectProps, MultiSelectOption } from "./components/multi-select";

export { Board } from "./components/board";
export type { BoardProps, BoardColumn, BoardSwimlane, BoardItem } from "./components/board";

export { MarkdownEditor } from "./components/markdown-editor";
export type { MarkdownEditorProps } from "./components/markdown-editor";

export * from "./components/table";

export {
  SoundAlertProvider,
  useSoundAlerts,
  useSoundAlert,
} from './context/SoundAlertContext';
export type {
  SoundAlertProviderProps,
  SoundAlertsValue,
  SoundAlertDefinition,
  SoundAlertOptions,
} from './context/SoundAlertContext';

// --- Permissions ---
export { PermsProvider, usePerms } from './context/PermsContext';
export { RequireAccess } from './components/RequireAccess';
export { RefusalDialogs, LowBalanceNote, useAccessInfo, adminNames, moduleName } from './components/refusal-dialogs';
export { classifyRefusal, raiseRefusal, noticeRefusal, fetchAccessInfo, confirmRange, loginPortalUrl, REFUSAL_EVENT } from './lib/refusals';
export type { Refusal, RangeQuote, AccessInfo, ModuleOffer, RangeNote } from './lib/refusals';
export {
  parsePerms, canRead, canManipulate, isLookup,
  PERMS, SLOT_NONE, SLOT_READ, SLOT_LOOKUP, SLOT_MANIPULATE,
} from './lib/permissions';
export {
  renewOrgToken,
  useRenewingOrgToken,
  getOrgToken,
  mintOrgToken,
  peekOrgToken,
  clearLegacyOrgCookies,
} from './lib/renewToken';
export type { RenewResult, UseRenewingTokenOptions } from './lib/renewToken';
export { installAuthInterceptors, authFetch, slugFromPath } from './lib/apiClient';
export type { AuthInterceptorOptions } from './lib/apiClient';
export type { ServiceKey } from './lib/permissions';
