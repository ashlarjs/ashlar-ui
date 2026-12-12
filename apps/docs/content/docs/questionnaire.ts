import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: [
    "Short surveys, onboarding and feedback, where one question at a time keeps people focused.",
    "Questions whose order matters, or where later ones build on earlier answers.",
  ],
  whenNotToUse: [
    "Forms people scan, compare or fill out of order, such as settings or checkout: show all fields at once.",
    "More than about eight questions: group them into sections of a normal form.",
  ],
  accessibility: [
    "Each question is a fieldset named by its title; focus moves to the title on every step and the step is announced.",
    "Options are native radio buttons and checkboxes, so arrows, Space and screen readers work as usual.",
    "A required question left blank shows a message linked to the question instead of a disabled button.",
    "Number keys pick options, Enter continues and Alt+Left goes back. Steps ease in without sliding under reduced motion.",
  ],
  usage: {
    imports: `import { Questionnaire, type Question } from "@/components/ui/questionnaire"`,
    code: `const questions: Question[] = [
  { id: "role", type: "single", title: "Your role?", options: [{ value: "eng", label: "Engineering" }, { value: "design", label: "Design" }] },
  { id: "notes", type: "text", title: "Anything else?", required: false },
];

<Questionnaire questions={questions} onComplete={save}>
  {() => <p>Thanks!</p>}
</Questionnaire>`,
  },
  examples: [
    { id: "feedback", title: "Feedback", description: "A 0–10 scale and a written reason, with controlled answers." },
  ],
  notes: [
    {
      title: "Question types",
      body: "`single` (one option, moves on by itself unless `autoAdvance` is false), `multiple` (any options), `scale` (a row of numbers from `min` to `max`, with optional end labels) and `text` (a written answer; Cmd or Ctrl+Enter continues). Questions are required unless `required: false`.",
    },
  ],
  api: [
    {
      name: "Questionnaire",
      description: "Steps through `questions`, then shows `children` with the answers.",
      props: [
        { name: "questions", type: "Question[]", required: true, description: "Each has an id, type, title and optional description and required." },
        { name: "answers", type: "Record<string, Answer>", description: "Answers by question id (controlled)." },
        { name: "defaultAnswers", type: "Record<string, Answer>" },
        { name: "onAnswersChange", type: "(answers) => void" },
        { name: "onComplete", type: "(answers) => void | Promise<void>", description: "On the last Submit; the button waits for a returned promise." },
        { name: "autoAdvance", type: "boolean", default: "true", description: "Move on a beat after a single-choice pick." },
        { name: "children", type: "(answers) => JSX.Element", description: "The finished state." },
        { name: "labels", type: "{ next, back, submit, required, step }", description: "Text, for translation." },
      ],
    },
  ],
} satisfies ComponentDoc;
