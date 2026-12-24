import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: ["Configure a billing period, product quantities and discounts."],
  usage: {
    imports: 'import { BillingSchedule } from "@/components/ui/billing-schedule"',
    code: "<BillingSchedule value={value} onChange={onChange} />",
  },
  examples: [],
  api: [
    {
      name: "BillingSchedule",
      props: [
        {
          name: "value",
          type: "BillingPhase",
          required: true,
        },
        {
          name: "onChange",
          type: "(next: BillingPhase) => void",
          required: true,
        },
        {
          name: "currency",
          type: "string",
        },
        {
          name: "locale",
          type: "string",
        },
        {
          name: "newProductTemplate",
          type: 'Omit<BillingProduct, "id">',
        },
        {
          name: "labels",
          type: "BillingScheduleLabels",
        },
        {
          name: "class",
          type: "string",
        },
      ],
    },
    {
      name: "BillingProduct",
      props: [
        {
          name: "id",
          type: "string",
          required: true,
        },
        {
          name: "name",
          type: "string",
          required: true,
        },
        {
          name: "unitPrice",
          type: "number",
          required: true,
        },
        {
          name: "quantity",
          type: "number",
          required: true,
        },
        {
          name: "repeat",
          type: "BillingRepeat",
          required: true,
        },
        {
          name: "timing",
          type: "BillingTiming",
          required: true,
        },
      ],
    },
    {
      name: "BillingPhase",
      props: [
        {
          name: "startDate",
          type: "string",
          required: true,
        },
        {
          name: "duration",
          type: "number",
          required: true,
        },
        {
          name: "durationUnit",
          type: "BillingDurationUnit",
          required: true,
        },
        {
          name: "products",
          type: "BillingProduct[]",
          required: true,
        },
        {
          name: "discountType",
          type: "BillingDiscountType",
          required: true,
        },
        {
          name: "discountValue",
          type: "number",
          required: true,
        },
        {
          name: "minimum",
          type: "number",
          required: true,
        },
      ],
    },
    {
      name: "BillingScheduleLabels",
      props: [
        {
          name: "title",
          type: "string",
        },
        {
          name: "startDate",
          type: "string",
        },
        {
          name: "duration",
          type: "string",
        },
        {
          name: "ends",
          type: "string",
        },
        {
          name: "months",
          type: "string",
        },
        {
          name: "years",
          type: "string",
        },
        {
          name: "products",
          type: "string",
        },
        {
          name: "addProduct",
          type: "string",
        },
        {
          name: "remove",
          type: "string",
        },
        {
          name: "productName",
          type: "string",
        },
        {
          name: "qty",
          type: "string",
        },
        {
          name: "price",
          type: "string",
        },
        {
          name: "repeat",
          type: "string",
        },
        {
          name: "timing",
          type: "string",
        },
        {
          name: "monthly",
          type: "string",
        },
        {
          name: "quarterly",
          type: "string",
        },
        {
          name: "yearly",
          type: "string",
        },
        {
          name: "once",
          type: "string",
        },
        {
          name: "advance",
          type: "string",
        },
        {
          name: "arrears",
          type: "string",
        },
        {
          name: "discount",
          type: "string",
        },
        {
          name: "minimum",
          type: "string",
        },
        {
          name: "subtotal",
          type: "string",
        },
        {
          name: "minTopUp",
          type: "string",
        },
        {
          name: "total",
          type: "string",
        },
        {
          name: "monthlyAvg",
          type: "string",
        },
        {
          name: "schedule",
          type: "string",
        },
        {
          name: "minApplied",
          type: "string",
        },
        {
          name: "empty",
          type: "string",
        },
      ],
    },
  ],
} satisfies ComponentDoc;
