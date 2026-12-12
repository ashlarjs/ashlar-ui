import { CheckIcon } from "@ashlar-ui/ui/icons";
import { Questionnaire, type Question } from "@ashlar-ui/ui/components/questionnaire";

const questions: Question[] = [
  {
    id: "role",
    type: "single",
    title: "What best describes your role?",
    description: "We'll set up your first dashboard around it.",
    options: [
      { value: "eng", label: "Engineering", description: "Deploys, incidents and error rates" },
      { value: "product", label: "Product", description: "Adoption, retention and funnels" },
      { value: "ops", label: "Operations", description: "Queues, SLAs and throughput" },
      { value: "finance", label: "Finance", description: "Revenue, spend and forecasts" },
    ],
  },
  {
    id: "sources",
    type: "multiple",
    title: "Which tools should we connect?",
    description: "Pick any; you can add more later.",
    options: [
      { value: "postgres", label: "Postgres" },
      { value: "stripe", label: "Stripe" },
      { value: "github", label: "GitHub" },
      { value: "linear", label: "Linear" },
    ],
  },
  {
    id: "confidence",
    type: "scale",
    title: "How confident are you in your current numbers?",
    min: 1,
    max: 5,
    minLabel: "Not at all",
    maxLabel: "Completely",
  },
  {
    id: "notes",
    type: "text",
    title: "Anything else we should know?",
    placeholder: "Optional",
    required: false,
  },
];

export default function QuestionnaireDemo() {
  return (
    <div class="w-[26rem] max-w-full rounded-2xl bg-card p-5 shadow-raised">
      <Questionnaire questions={questions} onComplete={() => new Promise((r) => setTimeout(r, 400))}>
        {() => (
          <div class="flex flex-col items-start gap-3 py-2">
            <span class="flex size-8 items-center justify-center rounded-full bg-fill-active">
              <CheckIcon class="size-4" />
            </span>
            <div class="flex flex-col gap-1">
              <p class="text-ui-lg font-semibold">Your workspace is ready</p>
              <p class="text-ui text-muted-foreground">We built a starter dashboard from your answers. Change anything from Settings.</p>
            </div>
          </div>
        )}
      </Questionnaire>
    </div>
  );
}
