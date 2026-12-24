import { ToolActivity } from "@ashlar-ui/ui/components/tool-activity";
export default function Demo() {
  return (
    <div class="w-full min-w-0 max-w-lg">
      <ToolActivity
        title="Tool Activity"
        tools={["Search", "Notes"].map((name, i) => ({
          name,
          days: Array.from({ length: 28 }, (_, j) => ({
            date: "May " + (j + 1),
            calls: (j * 7 + i * 3) % 13,
          })),
        }))}
      />
    </div>
  );
}
