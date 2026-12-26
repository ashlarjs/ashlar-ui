import { createSignal } from "solid-js";
import { AgentOrgChart, type OrgMember } from "@ashlar-ui/ui/components/agent-org-chart";
import {
  CalendarIcon,
  ChartIcon,
  ChatIcon,
  CreditCardIcon,
  DatabaseIcon,
  FileTextIcon,
  GitBranchIcon,
  MailIcon,
  TerminalIcon,
} from "@ashlar-ui/ui/icons";

const mail = { name: "Mail", icon: MailIcon };
const chat = { name: "Team chat", icon: ChatIcon };
const orders = { name: "Orders", icon: DatabaseIcon };
const payments = { name: "Payments", icon: CreditCardIcon };
const repo = { name: "Repository", icon: GitBranchIcon };
const shell = { name: "Terminal", icon: TerminalIcon };
const docs = { name: "Documents", icon: FileTextIcon };

const team: OrgMember[] = [
  {
    id: "ines",
    label: "Ines Duarte",
    role: "Head of operations",
    detail: "Runs the shop day to day and signs off the monthly report.",
  },
  {
    id: "theo",
    owner: "ines",
    label: "Theo Okafor",
    role: "Customer care",
    detail: "Answers for every reply and refund sent to a customer.",
  },
  {
    id: "triage",
    owner: "theo",
    label: "Inbox triage",
    model: "Claude Haiku 5.5",
    status: "working",
    detail: "Sorting 38 new messages by urgency.",
    tools: [mail, chat],
  },
  {
    id: "refunds",
    owner: "theo",
    label: "Refunds",
    model: "Claude Sonnet 5.6",
    status: "waiting",
    detail: "Checking returns against the 30-day policy.",
    request: "Refund €240 for order 1182? It arrived damaged, but the return is 4 days late.",
    tools: [orders, payments, mail],
  },
  {
    id: "mara",
    owner: "ines",
    label: "Mara Lindqvist",
    role: "Engineering",
    detail: "Owns the storefront and everything that ships to it.",
  },
  {
    id: "review",
    owner: "mara",
    label: "Code review",
    model: "Claude Opus 5.6",
    status: "working",
    detail: "Reading the checkout changes, 6 of 14 files done.",
    tools: [repo, shell, docs, chat],
  },
  {
    id: "tests",
    owner: "review",
    label: "Test runner",
    model: "Claude Haiku 5.5",
    status: "failed",
    detail: "2 of 212 checkout tests failed on the discount code step.",
    tools: [repo, shell],
  },
  {
    id: "kenji",
    owner: "ines",
    label: "Kenji Mori",
    role: "Finance",
    detail: "Closes the books on the last working day.",
  },
  {
    id: "invoices",
    owner: "kenji",
    label: "Invoice matching",
    model: "Claude Sonnet 5.6",
    status: "done",
    detail: "Matched 94 invoices to payments, none left over.",
    tools: [payments, docs],
  },
  {
    id: "forecast",
    owner: "kenji",
    label: "Cash forecast",
    model: "Claude Sonnet 5.6",
    status: "idle",
    detail: "Next run on Monday at 08:00.",
    tools: [{ name: "Reports", icon: ChartIcon }, { name: "Calendar", icon: CalendarIcon }],
  },
];

export default function AgentOrgChartDemo() {
  const [members, setMembers] = createSignal(team);
  const answer = (id: string, detail: string) =>
    setMembers((list) =>
      list.map((m) =>
        m.id === id ? { ...m, status: "working" as const, detail, request: undefined } : m,
      ),
    );
  return (
    <AgentOrgChart
      title="Shop operations"
      members={members()}
      onApprove={(id) => answer(id, "Sending the approved refund.")}
      onDecline={(id) => answer(id, "Writing to the customer about the declined refund.")}
    />
  );
}
