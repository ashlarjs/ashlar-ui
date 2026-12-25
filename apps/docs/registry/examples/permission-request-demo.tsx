import { createSignal } from "solid-js";
import { PermissionRequest } from "@ashlar-ui/ui/components/permission-request";
import type {
  PermissionGrant,
  PermissionRequestLabels,
  PermissionStatus,
} from "@ashlar-ui/ui/components/permission-request";

interface RequestState {
  status: PermissionStatus;
  grant?: PermissionGrant;
  expiresAt?: number;
}

const labels: PermissionRequestLabels = {
  who: "Requested by",
  why: "Why needed",
  whatHappens: "What will happen",
  allowOnce: "Allow once",
  allowHour: "For 1 hour",
  allowAlways: "Always",
  deny: "Deny",
  revoke: "Revoke",
  reopen: "Review again",
  showDetails: "Details",
  hideDetails: "Hide",
  denied: "Denied",
  expired: "Expired",
  grants: { once: "Allowed once", hour: "Allowed 1h", always: "Always allowed" },
  remainingMinutes: (m) => `${m}m left`,
};

export default function PermissionRequestDemo() {
  const [fsState, setFsState] = createSignal<RequestState>({ status: "pending" });
  const [calState, setCalState] = createSignal<RequestState>({
    status: "granted",
    grant: "hour",
    expiresAt: Date.now() + 42 * 60 * 1000,
  });

  const grantFor = (setter: (v: RequestState) => void, grant: PermissionGrant) => {
    setter({
      status: "granted",
      grant,
      expiresAt: grant === "hour" ? Date.now() + 60 * 60 * 1000 : undefined,
    });
  };

  return (
    <div class="w-full min-w-0 mx-auto max-w-xl space-y-3 p-4">
      <PermissionRequest
        id="perm-fs-write"
        agent="Build Agent"
        agentRole="Local toolchain runner"
        right="Write to workspace dist/ and lockfile"
        scope="fs.write"
        reason="Needs to emit compiled bundles and update dependency checksums after running tests."
        effects={[
          { action: "Create and overwrite bundle files", target: "client/web/dist/**" },
          { action: "Update resolved hashes", target: "client/web/package-lock.json" },
          { action: "Write JSON test report", target: "client/web/.reports/unit.json" },
        ]}
        status={fsState().status}
        grant={fsState().grant}
        expiresAt={fsState().expiresAt}
        labels={labels}
        onAllow={(_id, grant) => grantFor(setFsState, grant)}
        onDeny={() => setFsState({ status: "denied" })}
        onRevoke={() => setFsState({ status: "pending" })}
      />
      <PermissionRequest
        id="perm-cal-write"
        agent="Schedule Assistant"
        agentRole="Workspace calendar helper"
        right="Create team review invites"
        scope="calendar.events"
        reason="Schedules a 20-minute design review with the three PR reviewers."
        effects={[
          { action: "Create calendar event", target: "Engineering Reviews" },
          { action: "Send email invitation", target: "3 workspace members" },
        ]}
        status={calState().status}
        grant={calState().grant}
        expiresAt={calState().expiresAt}
        labels={labels}
        onAllow={(_id, grant) => grantFor(setCalState, grant)}
        onDeny={() => setCalState({ status: "denied" })}
        onRevoke={() => setCalState({ status: "pending" })}
      />
    </div>
  );
}
