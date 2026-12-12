import { MediaBar } from "@ashlar-ui/ui/components/media-bar"

export default function MediaBarStates() {
  return (
    <div class="flex flex-col items-center gap-3">
      <MediaBar placement="inline" playing onStop={() => {}} />
      <MediaBar placement="inline" playing={false} onStop={() => {}} />
      <MediaBar placement="inline" playing status="Chapter 2" onStop={() => {}} />
    </div>
  );
}
