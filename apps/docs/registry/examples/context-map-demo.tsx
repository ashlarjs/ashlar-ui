import { ContextMap } from "@ashlar-ui/ui/components/context-map";
export default function Demo() {
  return (
    <div class="w-full min-w-0 max-w-lg">
      <ContextMap
        title="Context Map"
        items={[
          { id: "a", label: "Search", value: 280, detail: "8 results" },
          { id: "b", label: "Draft", value: 430, detail: "First pass" },
          { id: "c", label: "Review", value: 190, detail: "2 checks" },
        ]}
        format={(n) => n + " tokens"}
      />
    </div>
  );
}
