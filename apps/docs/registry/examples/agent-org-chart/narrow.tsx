import { AgentOrgChart, type OrgMember } from "@ashlar-ui/ui/components/agent-org-chart";

const members: OrgMember[] = [
  { id: "ada", label: "Ada Novak", role: "Editor in chief" },
  { id: "leo", owner: "ada", label: "Leo Brandt", role: "News desk" },
  { id: "facts", owner: "leo", label: "Fact check", model: "Claude Opus 5.6", status: "working" },
  { id: "suki", owner: "ada", label: "Suki Tan", role: "Photo desk" },
  {
    id: "captions",
    owner: "suki",
    label: "Captions",
    model: "Claude Haiku 5.5",
    status: "waiting",
    request: "Is this the mayor on the left?",
  },
];

export default function AgentOrgChartNarrow() {
  return (
    <div class="w-full max-w-72">
      <AgentOrgChart title="Newsroom" members={members} />
    </div>
  );
}
