import type { JSX } from "@solidjs/web";
import { DropdownMenu as KMenu } from "@kobalte/core/dropdown-menu";
import { createMemo, createSignal, createUniqueId, flush, For, omit, Show, untrack } from "solid-js";
import {
  ArrowDownIcon,
  ArrowLeftIcon,
  ArrowRightIcon,
  ArrowUpIcon,
  ChevronDownIcon,
  EditIcon,
  GripVerticalIcon,
  PlusIcon,
  TrashIcon,
} from "../icons";
import { cn, composing } from "../lib/utils";
import {
  Table,
  createControllableState,
  tableHeaderLabelClass,
  type TableCellContext,
  type TableColumn,
  type TableHandle,
  type TableHeaderContext,
  type TableProps,
} from "./table";
import { WithTooltip } from "./tooltip";

/*
 * Spreadsheet-style table on the virtualized Table core. Cells edit in place (double-click, Enter
 * or just type; Enter / Tab commit and move, Esc cancels), arrow keys walk the grid, and border
 * handles insert or delete rows and columns: the grip on a row's start edge and the chevron on a
 * header open menus, and the + pills on each border insert right there.
 *
 *   <EditableTable aria-label="Tasks" defaultRows={rows} defaultColumns={columns} />
 */

export type EditableValue = string | number | null | undefined;
export type EditableRow = { id: string; [key: string]: EditableValue };

export type EditableColumn = {
  key: string;
  header: string;
  width?: number;
  minWidth?: number;
  grow?: boolean;
  align?: "left" | "center" | "right";
  /** "number" right-aligns and stores numbers. */
  type?: "text" | "number";
  placeholder?: string;
};

export type EditableTableLabels = {
  columnN: (n: number) => string;
  columnName: string;
  columnHeaderHint: string;
  columnOptions: (column: string) => string;
  insertBefore: string;
  insertAfter: string;
  insertColumnAfter: (column: string) => string;
  rename: string;
  deleteColumn: string;
  rowOptions: (row: number) => string;
  insertAbove: string;
  insertBelow: string;
  insertRowBelow: (row: number) => string;
  deleteRow: string;
  noRows: string;
  addFirstRow: string;
  newRow: string;
  cellLabel: (column: string, row: number) => string;
};

const EDITABLE_LABELS: EditableTableLabels = {
  columnN: (n) => `Column ${n}`,
  columnName: "Column name",
  columnHeaderHint: "Enter renames, Alt plus arrow keys moves the column",
  columnOptions: (c) => `${c} column options`,
  insertBefore: "Insert before",
  insertAfter: "Insert after",
  insertColumnAfter: (c) => `Insert column after ${c}`,
  rename: "Rename",
  deleteColumn: "Delete column",
  rowOptions: (r) => `Row ${r} options`,
  insertAbove: "Insert above",
  insertBelow: "Insert below",
  insertRowBelow: (r) => `Insert row below row ${r}`,
  deleteRow: "Delete row",
  noRows: "No rows",
  addFirstRow: "Add the first row",
  newRow: "New row",
  cellLabel: (c, r) => `${c}, row ${r}`,
};

type PassThrough = Pick<
  TableProps<EditableRow>,
  | "aria-label"
  | "height"
  | "headerHeight"
  | "overscan"
  | "selectable"
  | "selectedRowIds"
  | "defaultSelectedRowIds"
  | "onSelectionChange"
  | "resizable"
  | "minColumnWidth"
  | "onColumnResize"
  | "animateLayout"
  | "emptyState"
  | "variant"
  | "labels"
  | "class"
>;

export type EditableTableProps = PassThrough & {
  rows?: readonly EditableRow[];
  defaultRows?: readonly EditableRow[];
  onRowsChange?: (rows: EditableRow[]) => void;
  columns?: readonly EditableColumn[];
  defaultColumns?: readonly EditableColumn[];
  onColumnsChange?: (columns: EditableColumn[]) => void;
  onCellEdit?: (rowId: string, columnKey: string, value: EditableValue) => void;
  /** Build a blank row; defaults to an id and empty cells. */
  createRow?: (columns: readonly EditableColumn[]) => EditableRow;
  /** Build a new column; defaults to "Column N". */
  createColumn?: (columns: readonly EditableColumn[]) => EditableColumn;
  /** Show the "New row" band under the last row (default true). */
  showAddRow?: boolean;
  readOnly?: boolean;
  /** Drag headers to reorder (default true). */
  reorderable?: boolean;
  /** Row height in px (default 40). */
  rowHeight?: number;
  /** Words for menus, handles and cells; English by default. */
  editableLabels?: Partial<EditableTableLabels>;
  ref?: TableHandle | ((handle: TableHandle) => void);
};

type CellPos = { row: number; key: string };

const GUTTER = 32;

function toDraft(value: EditableValue) {
  return value == null ? "" : String(value);
}

function parseDraft(draft: string, column: EditableColumn | undefined): EditableValue {
  if (column?.type !== "number") return draft;
  const trimmed = draft.trim();
  if (!trimmed) return null;
  const n = Number(trimmed.replace(/,/g, ""));
  return Number.isFinite(n) ? n : draft;
}

/* Menu surface for the row and column handles. */
const menuContent =
  "z-50 min-w-40 origin-(--kb-menu-content-transform-origin) rounded-xl border border-border bg-popover text-popover-foreground shadow-surface p-1 text-popover-foreground outline-none data-expanded:animate-in data-expanded:fade-in-0 data-expanded:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95 motion-reduce:animate-none";
const menuItem =
  "flex h-8 cursor-default items-center gap-2 rounded-lg px-2 text-ui outline-none select-none data-disabled:pointer-events-none data-disabled:opacity-50 data-highlighted:bg-fill-hover [&_svg]:size-4 [&_svg]:shrink-0 [&_svg]:text-muted-foreground";
const menuDestructive = "text-destructive-text [&_svg]:text-destructive-text";
const handleTrigger =
  "flex cursor-pointer items-center justify-center text-muted-foreground opacity-0 outline-none transition-[opacity,background-color,box-shadow] duration-150 hover:bg-fill-hover focus-key:opacity-100 focus-key:focus-border data-expanded:bg-fill-hover data-expanded:opacity-100";

type MenuAction = { label: string; icon: JSX.Element; onSelect: () => void; destructive?: boolean; disabled?: boolean; separatorBefore?: boolean };

function HandleMenu(props: {
  label: string;
  class: string;
  trigger: JSX.Element;
  placement: "bottom-end" | "right-start";
  actions: () => MenuAction[];
}) {
  // An action moves focus itself (into a new row, a rename input), so the menu must not pull it
  // back to the trigger as it closes. Escape still returns focus to the trigger.
  let chose = false;
  return (
    <KMenu placement={props.placement} gutter={4} onOpenChange={(open) => open && (chose = false)}>
      <KMenu.Trigger as={WithTooltip} tip={props.label} data-no-drag aria-label={props.label} class={cn(handleTrigger, props.class)}>
        {props.trigger}
      </KMenu.Trigger>
      <KMenu.Portal>
        <KMenu.Content class={menuContent} onCloseAutoFocus={(e) => chose && e.preventDefault()}>
          <For each={props.actions()}>
            {(action) => (
              <>
                <Show when={action.separatorBefore}>
                  <KMenu.Separator class="-mx-1 my-1 h-px border-0 bg-border" />
                </Show>
                <KMenu.Item class={cn(menuItem, action.destructive && menuDestructive)} disabled={action.disabled}
                  onSelect={() => {
                    chose = true;
                    action.onSelect();
                  }}
                >
                  {action.icon}
                  {action.label}
                </KMenu.Item>
              </>
            )}
          </For>
        </KMenu.Content>
      </KMenu.Portal>
    </KMenu>
  );
}

/** Small + bubble that sits on a border and inserts there. */
function InsertPill(props: { label: string; onClick: () => void; class?: string; kind: "row" | "col" }) {
  return (
    <WithTooltip
      type="button"
      tip={props.label}
      data-no-drag
      data-insert-row={props.kind === "row" ? "" : undefined}
      data-insert-col={props.kind === "col" ? "" : undefined}
      aria-label={props.label}
      onClick={(e) => {
        e.stopPropagation();
        props.onClick();
      }}
      class={cn(
        "absolute z-30 flex size-4 cursor-pointer items-center justify-center rounded-full bg-foreground text-background outline-none after:absolute after:-inset-1",
        "scale-50 opacity-0 transition-[opacity,scale] duration-200 ease-[cubic-bezier(0.34,1.56,0.64,1)] hover:scale-125 focus-key:scale-100 focus-key:opacity-100 focus-key:focus-border motion-reduce:transition-none",
        props.class,
      )}
    >
      <PlusIcon class="size-2.5" />
    </WithTooltip>
  );
}

export function EditableTable(props: EditableTableProps) {
  const tableProps = omit(
    props,
    "rows", "defaultRows", "onRowsChange", "columns", "defaultColumns", "onColumnsChange", "onCellEdit", "createRow", "createColumn",
    "showAddRow", "readOnly", "reorderable", "rowHeight", "editableLabels", "ref", "emptyState",
  );
  const labels = createMemo(() => ({ ...EDITABLE_LABELS, ...props.editableLabels }));
  const readOnly = () => !!props.readOnly;

  const [rows, setRows] = createControllableState<readonly EditableRow[]>(
    () => props.rows,
    untrack(() => props.defaultRows) ?? [],
    (r) => props.onRowsChange?.(r.slice()),
  );
  const [columns, setColumns] = createControllableState<readonly EditableColumn[]>(
    () => props.columns,
    untrack(() => props.defaultColumns) ?? [],
    (c) => props.onColumnsChange?.(c.slice()),
  );

  let table: TableHandle | undefined;
  const forwardRef = (handle: TableHandle) => {
    table = handle;
    const ref = untrack(() => props.ref);
    if (typeof ref === "function") ref(handle);
  };

  const idPrefix = createUniqueId();
  let counter = 0;
  const nextId = (kind: string) => `${idPrefix}-${kind}${++counter}`;

  const [active, setActive] = createSignal<CellPos | null>(null);
  /** The cell being edited; `select` selects the draft on focus, otherwise the caret goes to the end. */
  const [editing, setEditing] = createSignal<{ pos: CellPos; select: boolean } | null>(null);
  let draft = "";
  const [renaming, setRenaming] = createSignal<string | null>(null);
  let renameDraft = "";

  const columnMap = createMemo(() => new Map(columns().map((c) => [c.key, c])));
  const samePos = (a: CellPos | null | undefined, b: CellPos) => !!a && a.row === b.row && a.key === b.key;

  /* focus management ------------------------------------------------------- */
  // Scrolling waits a frame: a just-inserted row only exists for the virtualizer after the
  // next render, so scrolling to it earlier would clamp to the old last row.
  const focusCell = (pos: CellPos, reveal: "auto" | "end" = "auto") => {
    setActive(pos);
    let tries = 0;
    const attempt = () => {
      const root = table?.element();
      if (tries === 0) {
        if (reveal === "end" && root) root.scrollTo({ top: root.scrollHeight - root.clientHeight });
        else table?.scrollToIndex(pos.row);
      }
      const el = root?.querySelector<HTMLElement>(`[data-cell="${pos.row}:${CSS.escape(pos.key)}"]`);
      if (el) el.focus({ preventScroll: true });
      else if (tries++ < 6) requestAnimationFrame(attempt);
    };
    requestAnimationFrame(attempt);
  };

  const move = (pos: CellPos, dRow: number, dCol: number) => {
    const cols = columns();
    const ci = cols.findIndex((c) => c.key === pos.key);
    const row = Math.min(Math.max(pos.row + dRow, 0), rows().length - 1);
    const col = Math.min(Math.max(ci + dCol, 0), cols.length - 1);
    if (row < 0 || col < 0) return;
    focusCell({ row, key: cols[col].key });
  };

  /* data edits ------------------------------------------------------------- */
  const writeCell = (pos: CellPos, value: EditableValue) => {
    const target = rows()[pos.row];
    if (!target || target[pos.key] === value) return;
    setRows((prev) => prev.map((r, i) => (i === pos.row ? { ...r, [pos.key]: value } : r)));
    props.onCellEdit?.(target.id, pos.key, value);
  };

  // Mount the input now and focus it before the next key arrives, so fast typing loses nothing.
  const startEditing = (pos: CellPos, initial: string, select: boolean) => {
    draft = initial;
    setEditing({ pos, select });
    flush();
    const input = table?.element()?.querySelector<HTMLInputElement>("input[data-cell-input]");
    if (!input) return;
    input.focus({ preventScroll: true });
    if (select) input.select();
    else input.setSelectionRange(input.value.length, input.value.length);
  };

  // Enter commits and then the input's blur fires too; clearing `editing` first makes the second call a no-op.
  const commit = (after?: (pos: CellPos) => void) => {
    const current = untrack(editing);
    if (!current) return;
    setEditing(null);
    writeCell(current.pos, parseDraft(draft, columnMap().get(current.pos.key)));
    after?.(current.pos);
  };

  const blankRow = (): EditableRow => {
    if (props.createRow) return props.createRow(columns());
    const row: EditableRow = { id: nextId("row") };
    for (const c of columns()) row[c.key] = c.type === "number" ? null : "";
    return row;
  };

  const insertRow = (index: number) => {
    const row = blankRow();
    const appending = index >= rows().length;
    setRows((prev) => {
      const next = prev.slice();
      next.splice(index, 0, row);
      return next;
    });
    // Appending keeps the "New row" band under the pointer: scroll to the very end.
    const first = columns()[0];
    if (first) focusCell({ row: index, key: first.key }, appending ? "end" : "auto");
  };

  const deleteRow = (index: number) => {
    const remaining = rows().length - 1;
    setRows((prev) => prev.filter((_, i) => i !== index));
    setEditing(null);
    const current = active();
    if (remaining > 0 && current) focusCell({ row: Math.min(index, remaining - 1), key: current.key });
    else setActive(null);
  };

  const focusRenameInput = () => {
    flush();
    const input = table?.element()?.querySelector<HTMLInputElement>("input[data-rename-input]");
    input?.focus();
    input?.select();
  };

  const startRename = (key: string) => {
    renameDraft = columnMap().get(key)?.header ?? "";
    setRenaming(key);
    focusRenameInput();
  };

  const insertColumn = (index: number) => {
    const cols = columns();
    const column = props.createColumn ? props.createColumn(cols) : { key: nextId("col"), header: labels().columnN(cols.length + 1), width: 140 };
    setColumns((prev) => {
      const next = prev.slice();
      next.splice(index, 0, column);
      return next;
    });
    renameDraft = column.header;
    setRenaming(column.key);
    // The new header renders a frame later, after the column list settles.
    requestAnimationFrame(focusRenameInput);
  };

  const deleteColumn = (key: string) => {
    if (columns().length <= 1) return;
    setColumns((prev) => prev.filter((c) => c.key !== key));
    setRows((prev) =>
      prev.map((r) => {
        if (!(key in r)) return r;
        const next = { ...r };
        delete next[key];
        return next;
      }),
    );
    if (active()?.key === key) setActive(null);
  };

  const commitRename = () => {
    const key = untrack(renaming);
    if (!key) return;
    setRenaming(null);
    const header = renameDraft.trim();
    if (header) setColumns((prev) => prev.map((c) => (c.key === key ? { ...c, header } : c)));
  };

  /* table wiring ----------------------------------------------------------- */
  const tableColumns = createMemo<TableColumn<EditableRow>[]>(() =>
    columns().map((c) => ({
      key: c.key,
      header: c.header,
      width: c.width ?? 160,
      minWidth: c.minWidth,
      grow: c.grow,
      align: c.align ?? (c.type === "number" ? "right" : "left"),
      class: "frame-lg frame-inset-1 px-0",
      headerClass:
        "has-[[data-insert-col]:hover]:shadow-[inset_-2px_0_0_var(--foreground)] rtl:has-[[data-insert-col]:hover]:shadow-[inset_2px_0_0_var(--foreground)]",
    })),
  );

  const isTabStop = (pos: CellPos) => {
    const current = active();
    return current ? samePos(current, pos) : pos.row === 0 && pos.key === columns()[0]?.key;
  };

  // Signals are only read inside JSX below, so the Table re-renders a cell only when its row changes.
  const renderCell = (ctx: TableCellContext<EditableRow> & { content: JSX.Element }) => {
    const pos = { row: ctx.dataIndex, key: ctx.column.key };
    const column = () => columnMap().get(pos.key);
    const alignEnd = ctx.column.align === "right";
    const value = ctx.value as EditableValue;
    const empty = value == null || value === "";

    return (
      <Show
        when={samePos(editing()?.pos, pos)}
        fallback={
          <div
            data-cell={`${pos.row}:${pos.key}`}
            tabindex={isTabStop(pos) ? 0 : -1}
            aria-readonly={readOnly() ? "true" : undefined}
            onFocus={() => setActive(pos)}
            onDblClick={() => !readOnly() && startEditing(pos, toDraft(value), true)}
            onKeyDown={(e) => {
              const arrows: Record<string, [number, number]> = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] };
              const step = arrows[e.key];
              if (step) {
                e.preventDefault();
                move(pos, step[0], step[1]);
                return;
              }
              if (readOnly()) return;
              if (e.key === "Enter" || e.key === "F2") {
                e.preventDefault();
                startEditing(pos, toDraft(value), true);
              } else if (e.key === "Backspace" || e.key === "Delete") {
                e.preventDefault();
                writeCell(pos, column()?.type === "number" ? null : "");
              } else if (e.key.length === 1 && !e.metaKey && !e.ctrlKey && !e.altKey) {
                e.preventDefault();
                startEditing(pos, e.key, false);
              }
            }}
            class={cn(
              "absolute inset-1 flex min-w-0 cursor-cell items-center rounded-inner px-2 outline-none",
              "focus-key:focus-border",
              alignEnd ? "justify-end" : "justify-start",
            )}
          >
            <span class={cn("truncate", empty && "text-muted-foreground/60")}>{empty ? (column()?.placeholder ?? "") : ctx.content}</span>
          </div>
        }
      >
        <input
          data-cell-input
          aria-label={labels().cellLabel(String(column()?.header ?? pos.key), pos.row + 1)}
          value={untrack(() => draft)}
          inputmode={column()?.type === "number" ? "decimal" : undefined}
          onInput={(e) => (draft = e.currentTarget.value)}
          onBlur={() => commit()}
          onKeyDown={(e) => {
            if (composing(e)) return;
            if (e.key === "Enter") {
              e.preventDefault();
              commit((p) => move(p, 1, 0));
            } else if (e.key === "Tab") {
              e.preventDefault();
              commit((p) => move(p, 0, e.shiftKey ? -1 : 1));
            } else if (e.key === "Escape") {
              e.preventDefault();
              setEditing(null);
              focusCell(pos);
            }
          }}
          class={cn(
            "absolute inset-1 min-w-0 rounded-inner bg-background px-2 text-ui text-foreground shadow-[inset_0_0_0_1px_var(--focus-border)] outline-none",
            alignEnd && "text-end tabular-nums",
          )}
        />
      </Show>
    );
  };

  const renderHeader = (ctx: TableHeaderContext<EditableRow>) => {
    const key = ctx.column.key;
    const header = String(ctx.column.header);
    return (
      <Show
        when={renaming() === key}
        fallback={
          <div
            {...ctx.labelProps}
            role="button"
            tabindex={0}
            aria-description={readOnly() ? undefined : labels().columnHeaderHint}
            onDblClick={() => !readOnly() && startRename(key)}
            onKeyDown={(e) => {
              ctx.labelProps.onKeyDown(e);
              if (!readOnly() && (e.key === "Enter" || e.key === "F2")) {
                e.preventDefault();
                startRename(key);
              }
            }}
            class={cn(tableHeaderLabelClass, "touch-none pe-8", ctx.column.align === "right" && "justify-end")}
          >
            <span class="truncate">{header}</span>
          </div>
        }
      >
        <input
          data-rename-input
          aria-label={labels().columnName}
          value={untrack(() => renameDraft)}
          onInput={(e) => (renameDraft = e.currentTarget.value)}
          onBlur={commitRename}
          onKeyDown={(e) => {
            if (composing(e)) return;
            if (e.key === "Enter") commitRename();
            if (e.key === "Escape") setRenaming(null);
          }}
          class="mx-1 h-7 min-w-0 flex-1 rounded-lg bg-background px-2 text-ui-sm font-medium text-foreground shadow-[inset_0_0_0_1px_var(--focus-border)] outline-none"
        />
      </Show>
    );
  };

  const headerAccessory = (ctx: TableHeaderContext<EditableRow>) => {
    const key = ctx.column.key;
    const header = String(ctx.column.header);
    const index = () => columns().findIndex((c) => c.key === key);
    return (
      <Show when={!readOnly()}>
        <HandleMenu
          label={labels().columnOptions(header)}
          placement="bottom-end"
          class="absolute end-2 size-6 rounded-lg group-hover/header:opacity-100"
          trigger={<ChevronDownIcon class="size-3.5" />}
          actions={() => [
            { label: labels().insertBefore, icon: <ArrowLeftIcon class="rtl:-scale-x-100" />, onSelect: () => insertColumn(index()) },
            { label: labels().insertAfter, icon: <ArrowRightIcon class="rtl:-scale-x-100" />, onSelect: () => insertColumn(index() + 1) },
            { label: labels().rename, icon: <EditIcon />, onSelect: () => startRename(key) },
            {
              label: labels().deleteColumn,
              icon: <TrashIcon />,
              onSelect: () => deleteColumn(key),
              destructive: true,
              disabled: columns().length <= 1,
              separatorBefore: true,
            },
          ]}
        />
        {/* On the last column the pill would hang past the table and add sideways scroll; "Insert after" appends there. */}
        <Show when={index() < columns().length - 1}>
          <InsertPill
            kind="col"
            label={labels().insertColumnAfter(header)}
            onClick={() => insertColumn(index() + 1)}
            class="top-1/2 -end-2 -translate-y-1/2 group-hover/header:scale-100 group-hover/header:opacity-100"
          />
        </Show>
      </Show>
    );
  };

  const gutter = createMemo(() =>
    readOnly()
      ? undefined
      : {
          width: GUTTER,
          cell: (ctx: { dataIndex: number }) => (
            <>
              <HandleMenu
                label={labels().rowOptions(ctx.dataIndex + 1)}
                placement="right-start"
                class="h-6 w-4 rounded-md group-hover/row:opacity-100"
                trigger={<GripVerticalIcon class="size-3.5" />}
                actions={() => [
                  { label: labels().insertAbove, icon: <ArrowUpIcon />, onSelect: () => insertRow(ctx.dataIndex) },
                  { label: labels().insertBelow, icon: <ArrowDownIcon />, onSelect: () => insertRow(ctx.dataIndex + 1) },
                  { label: labels().deleteRow, icon: <TrashIcon />, onSelect: () => deleteRow(ctx.dataIndex), destructive: true, separatorBefore: true },
                ]}
              />
              <InsertPill
                kind="row"
                label={labels().insertRowBelow(ctx.dataIndex + 1)}
                onClick={() => insertRow(ctx.dataIndex + 1)}
                class="-bottom-2 left-1/2 -translate-x-1/2 group-hover/row:scale-100 group-hover/row:opacity-100"
              />
            </>
          ),
        },
  );

  return (
    <Table<EditableRow>
      {...tableProps}
      ref={forwardRef}
      role="grid"
      data={rows()}
      columns={tableColumns()}
      getRowId={(row) => row.id}
      rowHeight={props.rowHeight ?? 40}
      reorderable={(props.reorderable ?? true) && !readOnly()}
      columnOrder={columns().map((c) => c.key)}
      onColumnOrderChange={(keys) =>
        setColumns((prev) => keys.map((k) => prev.find((c) => c.key === k)).filter(Boolean) as EditableColumn[])
      }
      renderCell={renderCell}
      renderHeader={renderHeader}
      headerAccessory={headerAccessory}
      gutter={gutter()}
      rowClass={() => "has-[[data-insert-row]:hover]:shadow-[inset_0_-2px_0_var(--foreground)]"}
      emptyState={
        props.emptyState ??
        (readOnly() ? (
          labels().noRows
        ) : (
          <button
            type="button"
            onClick={() => insertRow(0)}
            class="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg bg-card px-2.5 text-ui-sm font-medium text-foreground shadow-raised transition-[box-shadow,background-color] duration-150 ease-out outline-none hover:shadow-raised-hover focus-key:focus-border"
          >
            <PlusIcon class="size-3.5" />
            {labels().addFirstRow}
          </button>
        ))
      }
      footer={
        (props.showAddRow ?? true) && !readOnly() ? (
          <button
            type="button"
            onClick={() => insertRow(rows().length)}
            class="flex size-full cursor-pointer items-center gap-2 px-3 text-ui text-muted-foreground outline-none hover:bg-fill-hover hover:text-foreground focus-key:focus-border"
          >
            <PlusIcon class="size-4" />
            {labels().newRow}
          </button>
        ) : undefined
      }
    />
  );
}
