import { expect, test } from "bun:test";
import { getByRole } from "@testing-library/dom";
import { createAgent } from "@ui-sdk/solid/agent";
import { flush } from "solid-js";
import { journey } from "@/data/profile";
import { mount } from "../../../test/dom";
import { JourneyAccordion } from "./journey-accordion";

test("opens the first journey step by default and toggles via ui-sdk agent", async () => {
  const page = mount(() => <JourneyAccordion items={journey} />);

  const first = getByRole(page, "button", { name: /Abacus\.AI/ });
  const second = getByRole(page, "button", { name: /Portal/ });
  expect(first.getAttribute("aria-expanded")).toBe("true");
  expect(second.getAttribute("aria-expanded")).toBe("false");

  const agent = createAgent();
  const accordion = agent
    .snapshot()
    .find((entry) => !entry.offPage && entry.component === "accordion");
  expect(accordion?.label).toBe("Career journey");

  const result = await agent.act({
    steps: [{ ref: accordion!.ref, action: "open", args: ["portal"] }],
  });
  flush();
  expect(result.ok, result.error?.message).toBe(true);
  expect(second.getAttribute("aria-expanded")).toBe("true");
});
