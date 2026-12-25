import { createSignal } from "solid-js";
import { BillingSchedule } from "@ashlar-ui/ui/components/billing-schedule";
import type { BillingPhase } from "@ashlar-ui/ui/components/billing-schedule";

export default function BillingScheduleDemo() {
  const [phase, setPhase] = createSignal<BillingPhase>({
    startDate: "2026-01-01",
    duration: 12,
    durationUnit: "months",
    products: [
      {
        id: "p-1",
        name: "Workspace seats",
        unitPrice: 45,
        quantity: 10,
        repeat: "monthly",
        timing: "advance",
      },
      {
        id: "p-2",
        name: "Usage overage pack",
        unitPrice: 180,
        quantity: 1,
        repeat: "quarterly",
        timing: "arrears",
      },
      {
        id: "p-3",
        name: "Onboarding setup",
        unitPrice: 750,
        quantity: 1,
        repeat: "once",
        timing: "advance",
      },
    ],
    discountType: "percent",
    discountValue: 10,
    minimum: 6500,
  });

  return (
    <div class="w-full min-w-0 mx-auto max-w-2xl p-4">
      <BillingSchedule
        value={phase()}
        onChange={setPhase}
        currency="USD"
        locale="en-US"
        newProductTemplate={{
          name: "Add-on module",
          unitPrice: 120,
          quantity: 1,
          repeat: "monthly",
          timing: "advance",
        }}
        labels={{
          title: "Phase 1 · Annual commitment",
          startDate: "Start date",
          duration: "Duration",
          ends: "Ends",
          months: "Months",
          years: "Years",
          products: "Line items",
          addProduct: "Add item",
          remove: "Remove",
          productName: "Product name",
          qty: "Qty",
          price: "Unit price",
          repeat: "Repeat",
          timing: "Timing",
          monthly: "Monthly",
          quarterly: "Quarterly",
          yearly: "Yearly",
          once: "One-time",
          advance: "Advance",
          arrears: "Arrears",
          discount: "Phase discount",
          minimum: "Minimum commitment",
          subtotal: "Subtotal",
          minTopUp: "Minimum top-up",
          total: "Live phase total",
          monthlyAvg: "Effective monthly",
          schedule: "Charge cadence",
          minApplied: "Floor active",
          empty: "Add a product to build this billing phase.",
        }}
      />
    </div>
  );
}
