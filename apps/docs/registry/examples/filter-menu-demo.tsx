import { FilterMenu } from "@ashlar-ui/ui/components/filter-menu";

const groups = [
  { id: "stage", label: "Stage", options: [{ id: "new", label: "New lead" }, { id: "qualified", label: "Qualified" }, { id: "won", label: "Won" }, { id: "lost", label: "Lost" }] },
  { id: "owner", label: "Owner", options: [{ id: "me", label: "Me" }, { id: "team", label: "My team" }, { id: "none", label: "Unassigned" }] },
  { id: "size", label: "Deal size", chipPrefix: "Deal: ", options: [{ id: "s", label: "Under $5k" }, { id: "m", label: "$5k–$50k" }, { id: "l", label: "Over $50k" }] },
];

export default function FilterMenuDemo() {
  return <FilterMenu groups={groups} defaultValue={{ stage: ["qualified"] }} />;
}
