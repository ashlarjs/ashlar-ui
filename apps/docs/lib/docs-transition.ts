import { animate } from "motion";
import { DURATION, EASE_OUT, reducedMotion } from "@ashlar-ui/ui/lib/motion";

// Capture only static text. Never duplicate an island, heading, link or control.
function snapshot(header: HTMLElement) {
  const bounds = header.getBoundingClientRect();
  const nodes = header.querySelectorAll<HTMLElement>("[data-slot=breadcrumb-item], h1, :scope > p");
  const parts = Array.from(nodes, node => {
    const box = node.getBoundingClientRect();
    return { node, fontFamily: getComputedStyle(node).fontFamily, x: box.x - bounds.x, y: box.y - bounds.y, width: box.width };
  });
  return { header, bounds, parts };
}

let previous: ReturnType<typeof snapshot> | undefined;
let finish: (() => void) | undefined;

document.addEventListener("astro:before-swap", () => {
  finish?.();
  const header = document.querySelector<HTMLElement>("[data-docs-intro]");
  previous = header && !reducedMotion() && header.getBoundingClientRect().bottom > 56
    ? snapshot(header) : undefined;
});

document.addEventListener("astro:after-swap", () => {
  const old = previous;
  previous = undefined;
  const header = document.querySelector<HTMLElement>("[data-docs-intro]");
  if (!old || !header || reducedMotion() || location.hash) return;
  const next = snapshot(header);
  if (next.parts.length !== old.parts.length || Math.abs(next.bounds.top - old.bounds.top) > 48) return;

  const animations: Promise<void>[] = [];
  const cleanups: (() => void)[] = [];
  const move = (node: HTMLElement, dy: number) => {
    if (Math.abs(dy) < 1 || Math.abs(dy) > 160) return;
    node.style.transform = `translateY(${dy}px)`;
    const slide = animate(node, { transform: "translateY(0px)" }, { duration: DURATION.calm, ease: EASE_OUT });
    animations.push(slide.finished);
    cleanups.push(() => { slide.cancel(); node.style.transform = ""; });
  };

  for (const [i, part] of next.parts.entries()) {
    const prior = old.parts[i];
    const node = part.node;
    if (prior.node.textContent === node.textContent) {
      move(node, prior.y - part.y);
      continue;
    }
    const outgoing = document.createElement("div");
    outgoing.className = prior.node.className;
    outgoing.style.transition = "none";
    outgoing.inert = true;
    outgoing.setAttribute("aria-hidden", "true");
    outgoing.dataset.docsOutgoing = "";
    outgoing.append(...Array.from(prior.node.childNodes, child => child.cloneNode(true)));
    Object.assign(outgoing.style, {
      position: "absolute", left: prior.x + "px", top: prior.y + "px", width: prior.width + "px",
      pointerEvents: "none", fontFamily: prior.fontFamily,
    });
    if (node.matches("li")) {
      outgoing.classList.add("text-ui-sm", "text-muted-foreground");
      outgoing.querySelector("a")?.removeAttribute("href");
      outgoing.querySelector("[aria-current]")?.removeAttribute("aria-current");
    }
    header.append(outgoing);

    const distance = node.matches("h1") ? 7 : 4;
    const delay = node.matches("p") ? .045 : node.matches("h1") ? .02 : 0;
    // Set the first frame synchronously before Astro hands the new DOM to the browser.
    node.style.opacity = "0";
    node.style.transform = `translateY(${distance}px)`;
    const exit = animate(outgoing, {
      opacity: [1, 0], transform: ["translateY(0px)", `translateY(-${distance}px)`], filter: ["blur(0px)", "blur(3px)"],
    }, { duration: DURATION.quick, delay, ease: "easeInOut" });
    const enter = animate(node, {
      opacity: [0, 1], transform: [`translateY(${distance}px)`, "translateY(0px)"], filter: ["blur(3px)", "blur(0px)"],
    }, { duration: DURATION.standard, delay: delay + .05, ease: EASE_OUT });
    animations.push(exit.finished, enter.finished);
    cleanups.push(() => {
      outgoing.remove();
      exit.cancel();
      enter.cancel();
      node.style.opacity = node.style.transform = "";
    });
  }
  const body = header.nextElementSibling;
  if (body instanceof HTMLElement) move(body, old.bounds.height - next.bounds.height);
  const cleanup = () => {
    if (finish !== cleanup) return;
    cleanups.forEach(clear => clear());
    finish = undefined;
  };
  finish = cleanup;
  void Promise.allSettled(animations).then(cleanup);
});
