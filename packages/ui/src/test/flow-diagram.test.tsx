import { expect, it } from "vitest";
import { render } from "./render";
import { FlowDiagram } from "../components/flow-diagram";

it("retains explicit zeros, omits invalid values and exposes text independently of connectors", () => {
  const { container } = render(() => (
    <FlowDiagram
      label="Flow"
      inputs={[{ label: "No traffic", value: 0 }]}
      hub={{ label: "Router" }}
      outputs={[
        { label: "Unreported", value: NaN },
        { label: "Measured", value: 2000 },
      ]}
    />
  ));
  expect(container.querySelector("figure")?.getAttribute("aria-label")).toBe("Flow");
  expect(container.querySelector('[data-slot="flow-diagram"]')).not.toBeNull();
  expect(container.textContent).toContain("No traffic0");
  expect(container.textContent).toContain("Measured2,000");
  expect(container.querySelectorAll("svg[aria-hidden=true] g")).toHaveLength(3);
  expect(container.innerHTML).not.toMatch(/NaN|Infinity/);
});
