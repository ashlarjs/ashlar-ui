import { Endpoint } from "@ashlar-ui/ui/components/endpoint";

export default function EndpointDemo() {
  return (
    <div class="flex w-full max-w-xl flex-col gap-3">
      <Endpoint method="get" server="https://api.example.com/v1" path="/projects/{projectId}/members" />
      <Endpoint method="post" path="/projects" />
      <Endpoint method="delete" path="/projects/:id/tokens" deprecated />
    </div>
  );
}
