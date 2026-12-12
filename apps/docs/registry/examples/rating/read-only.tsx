import { Rating } from "@ashlar-ui/ui/components/rating";

const agents = [
  { name: "Researcher", score: 4.6 },
  { name: "Summariser", score: 3.4 },
  { name: "Reviewer", score: 4.0 },
];

export default function RatingReadOnly() {
  return (
    <ul class="flex w-64 flex-col gap-2 text-ui">
      {agents.map((a) => (
        <li class="flex items-center justify-between gap-3">
          <span>{a.name}</span>
          <Rating readOnly value={a.score} size="sm" />
        </li>
      ))}
    </ul>
  );
}
