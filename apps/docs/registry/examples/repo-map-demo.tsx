import { RepoMap } from "@ashlar-ui/ui/components/repo-map";
export default function Demo() {
  return (
    <div class="w-full min-w-0 max-w-lg">
      <RepoMap
        title="Repo Map"
        items={[
          { id: "a", label: "app.ts", value: 280, detail: "8 results" },
          { id: "b", label: "editor.ts", value: 430, detail: "First pass" },
          { id: "c", label: "tests.ts", value: 190, detail: "2 checks" },
        ].map((n, i) => ({ ...n, owner: ["Mia", "Jin", "Ari"][i] }))}
        format={(n) => n + " lines"}
      />
    </div>
  );
}
