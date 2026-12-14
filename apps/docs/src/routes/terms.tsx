import { defineFileRoute } from "@solidjs/router/fs";
import { ssg } from "ashlarjs";
import { LegalPage } from "../../components/site/legal-page";

export const route = defineFileRoute("/terms", { info: ssg() });

// TODO(owner): write the terms. Cover the Pro licence (what a purchase lets you do with the
// source), payment and refunds, and the free components' MIT licence.
export default function Terms() {
  return <LegalPage title="Terms of Service" summary="The terms for using AshlarUI and buying AshlarUI Pro." />;
}
