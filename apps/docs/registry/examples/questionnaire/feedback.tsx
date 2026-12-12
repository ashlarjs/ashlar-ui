import { createSignal } from "solid-js";
import { Questionnaire, type Answers, type Question } from "@ashlar-ui/ui/components/questionnaire";

const questions: Question[] = [
  {
    id: "score",
    type: "scale",
    title: "How likely are you to recommend us to a colleague?",
    min: 0,
    max: 10,
    minLabel: "Not likely",
    maxLabel: "Very likely",
  },
  {
    id: "why",
    type: "text",
    title: "What's the main reason for your score?",
    rows: 4,
  },
];

/** Controlled answers, with the results printed below. */
export default function QuestionnaireFeedback() {
  const [answers, setAnswers] = createSignal<Answers>({});
  return (
    <div class="flex w-[28rem] max-w-full flex-col gap-3">
      <div class="rounded-2xl bg-card p-5 shadow-raised">
        <Questionnaire questions={questions} answers={answers()} onAnswersChange={setAnswers}>
          {(a) => <p class="py-2 text-ui">Thanks. A score of {String(a.score)} is noted.</p>}
        </Questionnaire>
      </div>
      <pre class="overflow-x-auto px-1 font-mono text-ui-xs text-muted-foreground">{JSON.stringify(answers())}</pre>
    </div>
  );
}
