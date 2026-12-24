import { useFormatLocale } from "./locale-provider";
import { cn } from "../lib/utils";
import { SegmentedControl } from "./segmented-control";
import { Button } from "./button";
import { Input } from "./input";
import { ChoiceSelect } from "./select";
import { createMemo, For, Show } from "solid-js";

export type BillingDurationUnit = "months" | "years";
export type BillingRepeat = "monthly" | "quarterly" | "yearly" | "once";
export type BillingTiming = "advance" | "arrears";
export type BillingDiscountType = "percent" | "fixed";

export interface BillingProduct {
  id: string;
  name: string;
  unitPrice: number;
  quantity: number;
  repeat: BillingRepeat;
  timing: BillingTiming;
}

export interface BillingPhase {
  startDate: string;
  duration: number;
  durationUnit: BillingDurationUnit;
  products: BillingProduct[];
  discountType: BillingDiscountType;
  discountValue: number;
  minimum: number;
}

export interface BillingScheduleLabels {
  title?: string;
  startDate?: string;
  duration?: string;
  ends?: string;
  months?: string;
  years?: string;
  products?: string;
  addProduct?: string;
  remove?: string;
  productName?: string;
  qty?: string;
  price?: string;
  repeat?: string;
  timing?: string;
  monthly?: string;
  quarterly?: string;
  yearly?: string;
  once?: string;
  advance?: string;
  arrears?: string;
  discount?: string;
  minimum?: string;
  subtotal?: string;
  minTopUp?: string;
  total?: string;
  monthlyAvg?: string;
  schedule?: string;
  minApplied?: string;
  empty?: string;
}

export interface BillingScheduleProps {
  value: BillingPhase;
  onChange: (next: BillingPhase) => void;
  currency?: string;
  locale?: string;
  newProductTemplate?: Omit<BillingProduct, "id">;
  labels?: BillingScheduleLabels;
  class?: string;
}

const DEFAULTS: Required<BillingScheduleLabels> = {
  title: "Billing phase",
  startDate: "Start",
  duration: "Duration",
  ends: "Ends",
  months: "Months",
  years: "Years",
  products: "Products",
  addProduct: "Add product",
  remove: "Remove",
  productName: "Product",
  qty: "Qty",
  price: "Unit price",
  repeat: "Repeat",
  timing: "Timing",
  monthly: "Monthly",
  quarterly: "Quarterly",
  yearly: "Yearly",
  once: "Once",
  advance: "Advance",
  arrears: "Arrears",
  discount: "Discount",
  minimum: "Minimum",
  subtotal: "Subtotal",
  minTopUp: "Minimum top-up",
  total: "Phase total",
  monthlyAvg: "Monthly avg",
  schedule: "Charge cadence",
  minApplied: "Min floor",
  empty: "No products in this phase.",
};

const addMonths = (iso: string, months: number): string => {
  const p = iso.split("-").map(Number);
  if (p.length !== 3 || p.some(Number.isNaN)) return iso;
  return new Date(Date.UTC(p[0] ?? 2026, (p[1] ?? 1) - 1 + months, p[2] ?? 1))
    .toISOString()
    .slice(0, 10);
};

const num = (v: string, min = 0): number => {
  const n = Number(v);
  return Number.isFinite(n) ? Math.max(min, n) : min;
};

let nextId = 1;

export function BillingSchedule(props: BillingScheduleProps) {
  const t = createMemo(() => ({ ...DEFAULTS, ...props.labels }));
  const locale = useFormatLocale(() => props.locale);
  const fmt = createMemo(
    () =>
      new Intl.NumberFormat(locale(), {
        style: "currency",
        currency: props.currency ?? "USD",
        maximumFractionDigits: 2,
      }),
  );
  const months = createMemo(() =>
    Math.max(1, Math.round(props.value.duration) * (props.value.durationUnit === "years" ? 12 : 1)),
  );
  const endDate = createMemo(() => addMonths(props.value.startDate, months()));

  const calc = createMemo(() => {
    const m = months();
    const nBuckets = Math.min(m, 12);
    const buckets = Array.from({ length: nBuckets }, () => ({ adv: 0, arr: 0 }));
    const lines = props.value.products.map((p) => {
      const step =
        p.repeat === "monthly" ? 1 : p.repeat === "quarterly" ? 3 : p.repeat === "yearly" ? 12 : m;
      const count = p.repeat === "once" ? 1 : Math.ceil(m / step);
      const charge = Math.max(0, p.unitPrice) * Math.max(0, p.quantity);
      for (let k = 0; k < count; k++) {
        const mo =
          p.timing === "advance" ? Math.min(m - 1, k * step) : Math.min(m - 1, (k + 1) * step - 1);
        const b = buckets[Math.min(nBuckets - 1, Math.floor((mo * nBuckets) / m))];
        if (b) {
          if (p.timing === "advance") b.adv += charge;
          else b.arr += charge;
        }
      }
      return { id: p.id, count, total: charge * count };
    });
    const subtotal = lines.reduce((s, l) => s + l.total, 0);
    const dv = Math.max(0, props.value.discountValue);
    const discountAmt =
      props.value.discountType === "percent"
        ? (subtotal * Math.min(100, dv)) / 100
        : Math.min(subtotal, dv);
    const net = Math.max(0, subtotal - discountAmt);
    const topUp = Math.max(0, Math.max(0, props.value.minimum) - net);
    const total = net + topUp;
    const maxB = Math.max(1, ...buckets.map((b) => b.adv + b.arr));
    return { lines, buckets, maxB, subtotal, discountAmt, topUp, total, avg: total / m };
  });

  const patch = (p: Partial<BillingPhase>) => props.onChange({ ...props.value, ...p });
  const patchProd = (idx: number, p: Partial<BillingProduct>) =>
    patch({ products: props.value.products.map((it, i) => (i === idx ? { ...it, ...p } : it)) });
  const addProd = () => {
    const base = props.newProductTemplate ?? {
      name: "",
      unitPrice: 100,
      quantity: 1,
      repeat: "monthly" as BillingRepeat,
      timing: "advance" as BillingTiming,
    };
    patch({ products: [...props.value.products, { ...base, id: `bp-${nextId++}` }] });
  };
  const rmProd = (idx: number) =>
    patch({ products: props.value.products.filter((_, i) => i !== idx) });
  const inp =
    "rounded-xl border border-border/60 bg-card shadow-sm px-2 py-1 text-ui-sm text-foreground outline-none focus-key:underline";

  return (
    <section
      data-slot="billing-schedule"
      data-visualization=""
      class={cn(
        "@container rounded-lg border border-border bg-card p-4 text-foreground",
        props.class,
      )}
    >
      <div class="flex flex-wrap items-baseline justify-between gap-2 pb-3 border-b border-border">
        <h2 class="text-ui font-medium">{t().title}</h2>
        <div class="flex flex-wrap items-center gap-x-3 gap-y-1 text-ui-sm text-muted-foreground tabular-nums">
          <span>
            {props.value.startDate} → {endDate()} ({months()}m)
          </span>
          <span class="font-medium text-foreground">{fmt().format(calc().total)}</span>
        </div>
      </div>
      <div class="mt-3 grid grid-cols-1 gap-3 @md:grid-cols-2">
        <label class="flex flex-col gap-1 text-ui-sm text-muted-foreground">
          <span>{t().startDate}</span>
          <Input
            size="sm"
            type="date"
            class={`${inp} tabular-nums`}
            value={props.value.startDate}
            onInput={(e) => patch({ startDate: e.currentTarget.value })}
          />
        </label>
        <div class="flex flex-col gap-1 text-ui-sm text-muted-foreground">
          <span>
            {t().duration} · {t().ends} {endDate()}
          </span>
          <div class="flex gap-1.5">
            <Input
              size="sm"
              type="number"
              aria-label={t().duration}
              min="1"
              max="120"
              class={`${inp} w-20 tabular-nums`}
              value={props.value.duration}
              onInput={(e) => patch({ duration: num(e.currentTarget.value, 1) })}
            />
            <SegmentedControl
              size="sm"
              pill={false}
              ariaLabel={t().duration}
              value={props.value.durationUnit}
              options={(["months", "years"] as const).map((value) => ({
                value,
                label: t()[value],
              }))}
              onChange={(durationUnit) => patch({ durationUnit })}
            />
          </div>
        </div>
      </div>
      <div class="mt-4">
        <div class="mb-2 flex items-center justify-between gap-2">
          <span class="text-ui-sm font-medium text-muted-foreground">{t().products}</span>
          <Button size="sm" variant="default" type="button" onClick={addProd}>
            + {t().addProduct}
          </Button>
        </div>
        <Show
          when={props.value.products.length > 0}
          fallback={
            <p class="rounded-lg bg-muted p-3 text-ui-sm text-muted-foreground">{t().empty}</p>
          }
        >
          <div class="flex flex-col gap-2">
            <For each={props.value.products}>
              {(item, index) => (
                <div class="grid grid-cols-2 gap-1.5 rounded-lg border border-border bg-muted p-2 @2xl:grid-cols-[minmax(0,1.4fr)_4.5rem_5.5rem_6.5rem_auto_auto] @2xl:items-center">
                  <Input
                    size="sm"
                    type="text"
                    aria-label={t().productName}
                    placeholder={t().productName}
                    class={`${inp} col-span-2 @2xl:col-span-1`}
                    value={item.name}
                    onInput={(e) => patchProd(index(), { name: e.currentTarget.value })}
                  />
                  <Input
                    size="sm"
                    type="number"
                    min="0"
                    aria-label={t().qty}
                    class={`${inp} tabular-nums`}
                    value={item.quantity}
                    onInput={(e) => patchProd(index(), { quantity: num(e.currentTarget.value) })}
                  />
                  <Input
                    size="sm"
                    type="number"
                    min="0"
                    step="0.01"
                    aria-label={t().price}
                    class={`${inp} tabular-nums`}
                    value={item.unitPrice}
                    onInput={(e) => patchProd(index(), { unitPrice: num(e.currentTarget.value) })}
                  />
                  <ChoiceSelect
                    label={t().repeat}
                    value={item.repeat}
                    options={(["monthly", "quarterly", "yearly", "once"] as const).map((value) => ({
                      value,
                      label: t()[value],
                    }))}
                    onChange={(repeat) => patchProd(index(), { repeat })}
                  />
                  <Button
                    size="sm"
                    variant="outline"
                    type="button"
                    aria-label={t().timing}
                    aria-pressed={item.timing === "arrears" ? "true" : "false"}
                    onClick={() =>
                      patchProd(index(), {
                        timing: item.timing === "advance" ? "arrears" : "advance",
                      })
                    }
                  >
                    {t()[item.timing]}
                  </Button>
                  <div class="flex items-center justify-end gap-2 tabular-nums text-ui-sm">
                    <span class="font-medium">
                      {fmt().format(calc().lines[index()]?.total ?? 0)}
                    </span>
                    <Button
                      size="sm"
                      variant="ghost"
                      type="button"
                      aria-label={`${t().remove} ${item.name}`}
                      onClick={() => rmProd(index())}
                      class="text-destructive-text"
                    >
                      ×
                    </Button>
                  </div>
                </div>
              )}
            </For>
          </div>
        </Show>
      </div>
      <div class="mt-3 grid grid-cols-1 gap-3 @md:grid-cols-2">
        <div class="flex flex-col gap-1 text-ui-sm text-muted-foreground">
          <span>{t().discount}</span>
          <div class="flex gap-1.5">
            <Input
              size="sm"
              type="number"
              aria-label={t().discount}
              min="0"
              max={props.value.discountType === "percent" ? 100 : undefined}
              step="0.5"
              class={`${inp} w-24 tabular-nums`}
              value={props.value.discountValue}
              onInput={(e) => patch({ discountValue: num(e.currentTarget.value) })}
            />
            <SegmentedControl
              size="sm"
              pill={false}
              ariaLabel={t().discount}
              value={props.value.discountType}
              options={[
                { value: "percent", label: "%" },
                { value: "fixed", label: props.currency ?? "USD" },
              ]}
              onChange={(discountType) => patch({ discountType })}
            />
          </div>
        </div>
        <label class="flex flex-col gap-1 text-ui-sm text-muted-foreground">
          <span>{t().minimum}</span>
          <Input
            size="sm"
            type="number"
            min="0"
            step="10"
            class={`${inp} tabular-nums`}
            value={props.value.minimum}
            onInput={(e) => patch({ minimum: num(e.currentTarget.value) })}
          />
        </label>
      </div>
      <div class="mt-4 grid grid-cols-1 gap-3 border-t border-border pt-3 @md:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
        <div class="flex flex-col justify-between gap-1.5 rounded-lg bg-muted p-2.5">
          <div class="flex items-center justify-between text-ui-sm text-muted-foreground">
            <span>{t().schedule}</span>
            <span>
              {t().advance} / {t().arrears}
            </span>
          </div>
          <svg viewBox="0 0 240 44" class="h-11 w-full" role="img" aria-label={t().schedule}>
            <For each={calc().buckets}>
              {(b, i) => {
                const w = () => 240 / calc().buckets.length;
                const advH = () => (b.adv / calc().maxB) * 38;
                const arrH = () => (b.arr / calc().maxB) * 38;
                return (
                  <g>
                    <rect
                      x={i() * w() + 2}
                      y={42 - advH() - arrH()}
                      width={Math.max(2, w() - 4)}
                      height={arrH()}
                      rx="1.5"
                      class="fill-current text-muted-foreground opacity-55"
                    />
                    <rect
                      x={i() * w() + 2}
                      y={42 - advH()}
                      width={Math.max(2, w() - 4)}
                      height={advH()}
                      rx="1.5"
                      class="fill-current text-foreground opacity-85"
                    />
                  </g>
                );
              }}
            </For>
          </svg>
        </div>
        <dl class="flex flex-col gap-1 text-ui-sm tabular-nums">
          <div class="flex justify-between">
            <dt class="text-muted-foreground">{t().subtotal}</dt>
            <dd>{fmt().format(calc().subtotal)}</dd>
          </div>
          <Show when={calc().discountAmt > 0}>
            <div class="flex justify-between">
              <dt class="text-muted-foreground">{t().discount}</dt>
              <dd class="text-success-text">−{fmt().format(calc().discountAmt)}</dd>
            </div>
          </Show>
          <Show when={calc().topUp > 0}>
            <div class="flex justify-between">
              <dt class="text-muted-foreground">
                {t().minTopUp} ({t().minApplied})
              </dt>
              <dd>+{fmt().format(calc().topUp)}</dd>
            </div>
          </Show>
          <div class="mt-1 flex items-baseline justify-between border-t border-border pt-1.5 text-ui font-medium">
            <dt>{t().total}</dt>
            <dd>{fmt().format(calc().total)}</dd>
          </div>
          <div class="flex justify-between text-muted-foreground">
            <dt>{t().monthlyAvg}</dt>
            <dd>{fmt().format(calc().avg)}</dd>
          </div>
        </dl>
      </div>
    </section>
  );
}
