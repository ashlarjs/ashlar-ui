import { defineFileRoute } from "@solidjs/router/fs";
import { ssg } from "ashlarjs";
import { LegalPage } from "../../components/site/legal-page";

export const route = defineFileRoute("/privacy", { info: ssg() });

// TODO(owner): write the privacy policy. Cover what the site and the Pro checkout collect, why,
// who processes it, how long it is kept, and how to ask for it to be deleted.
export default function Privacy() {
  return <LegalPage title="Privacy Policy" summary="How AshlarUI handles your data." />;
}
