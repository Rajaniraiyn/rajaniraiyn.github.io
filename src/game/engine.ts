// A small DOM platformer. The page is the level: every `[data-platform]` element's top edge is a
// one-way ledge (jump up through it, land on it, drop down with ↓), and the bottom of the document
// is the floor. Where the layout leaves a vertical gap a single jump can't clear, the engine adds
// small stepping stones of its own, so the top is reachable at every width. Physics run at a fixed
// step, so jumps reach the same height at any frame rate.
import { PLATFORM_ENTER, PLATFORM_LEAVE, type Surface } from "./platform";

export type Controls = {
  left: boolean;
  right: boolean;
  walk: boolean;
  jump: boolean;
  down: boolean;
};
export type SoundEvent = "step" | "jump" | "land";
export type Pose = "stand" | "walk" | "run" | "air" | "dance";

const STEP = 1 / 120;
const GRAVITY = 2600; // px/s²
const RUN = 340; // px/s
const WALK = 150;
const ACCEL = 2400;
const JUMP = 1060; // px/s: a jump clears ~215px, ~390px with the air jump
/** The jump's launch speed, px/s: the scale for the sprite's squash and stretch. */
export const JUMP_SPEED = JUMP;
const AIR_JUMPS = 1;
const MAX_FALL = 1500;
const COYOTE = 0.1; // s after leaving a ledge that a jump still counts as grounded
const BUFFER = 0.12; // s before landing that a jump press is remembered
const HALF_WIDTH = 14; // the feet's half width, narrower than the 80px sprite
const DROP = 0.3; // s a dropped-through ledge is ignored
const MAX_GAP = 160; // px: taller gaps between ledges get stepping stones
const STONE_WIDTH = 128;
const ZIGZAG = 96; // px each stone shifts sideways from the one below

type Ledge = {
  element: Element;
  surface: Surface;
  left: number;
  right: number;
  top: number;
};

/**
 * Stepping stones for every vertical gap taller than MAX_GAP between consecutive ledges: a short
 * zigzag stair rising from the middle of the ledge below the gap, so each stone is a straight jump
 * from the one under it.
 */
export function stones(
  ledges: readonly { top: number; left: number; right: number }[],
  floor: number,
  column: { left: number; right: number },
) {
  const below = new Map<number, { left: number; right: number }>();
  for (const ledge of ledges) {
    const top = Math.round(ledge.top);
    const widest = below.get(top);
    if (!widest || ledge.right - ledge.left > widest.right - widest.left)
      below.set(top, ledge);
  }
  below.set(Math.round(floor), column);
  const tops = [...below.keys()].sort((a, b) => a - b);
  const result: { left: number; top: number }[] = [];
  for (let index = 1; index < tops.length; index++) {
    const upper = tops[index - 1]!;
    const lower = tops[index]!;
    const gap = lower - upper;
    if (gap <= MAX_GAP) continue;
    const span = below.get(lower)!;
    const base = Math.min(
      Math.max(
        (span.left + span.right) / 2 - STONE_WIDTH / 2 - ZIGZAG / 2,
        column.left,
      ),
      column.right - STONE_WIDTH - ZIGZAG,
    );
    const count = Math.ceil(gap / MAX_GAP) - 1;
    for (let step = 1; step <= count; step++) {
      result.push({
        left: Math.round(Math.max(base + (step % 2 ? 0 : ZIGZAG), 0)),
        top: Math.round(lower - (gap * step) / (count + 1)),
      });
    }
  }
  return result;
}

export type EngineOptions = {
  /** Draws the player: feet at (x, y) in document coordinates, facing left or right. */
  /** Each frame: feet position, facing, pose, and vertical speed in px/s (up is negative). */
  draw: (x: number, y: number, facing: -1 | 1, pose: Pose, vy: number) => void;
  sound?: (event: SoundEvent, surface: Surface, intensity: number) => void;
  /** Snap the camera instead of easing it. */
  reducedMotion?: boolean;
};

export function createEngine(options: EngineOptions) {
  const controls: Controls = {
    left: false,
    right: false,
    walk: false,
    jump: false,
    down: false,
  };
  let ledges: Ledge[] = [];
  // The engine's own stepping stones, drawn in a layer of their own.
  const layer = document.createElement("div");
  layer.setAttribute("aria-hidden", "true");
  layer.className = "pointer-events-none absolute inset-x-0 top-0 z-90";
  let laidOut = "";
  let dirty = true;
  let floor = 0;
  let width = 0;

  let x = 80;
  let y = 0;
  let vx = 0;
  let vy = 0;
  let facing: -1 | 1 = 1;
  let support: Ledge | "floor" | undefined;
  let airJumps = AIR_JUMPS;
  let sinceGround = 0;
  let jumpBuffer = 0;
  let jumpHeld = false;
  let ignored: { element: Element; until: number } | undefined;
  let stepTimer = 0;
  let idle = 0;
  let clock = 0;

  const measure = () => {
    dirty = false;
    const scrollX = window.scrollX;
    const scrollY = window.scrollY;
    floor = document.documentElement.scrollHeight;
    width = document.documentElement.scrollWidth;
    ledges = [];
    for (const element of document.querySelectorAll<HTMLElement>(
      "[data-platform]",
    )) {
      const rect = element.getBoundingClientRect();
      // Hidden ones (closed accordion panels, display: none) measure as empty.
      if (rect.width < 8 || rect.height === 0) continue;
      // Clip to the page, so content scrolled out of a horizontal scroller isn't a ledge.
      const left = Math.max(rect.left + scrollX, 0);
      const right = Math.min(rect.right + scrollX, width);
      if (right - left < 8) continue;
      ledges.push({
        element,
        surface: element.dataset.platform as Surface,
        left,
        right,
        top: rect.top + scrollY,
      });
    }
    const main = document.querySelector("main")?.getBoundingClientRect();
    const column = main
      ? { left: main.left + scrollX, right: main.right + scrollX }
      : { left: 0, right: width };
    // Only ledges wide enough to aim for count as steps up.
    const placed = stones(
      ledges.filter((ledge) => ledge.right - ledge.left >= 40),
      floor,
      column,
    );
    const key = JSON.stringify(placed);
    if (key !== laidOut) {
      laidOut = key;
      // Reuse stones by index, so one the player stands on stays the same element and the
      // support check below follows it instead of dropping the player through.
      while (layer.children.length > placed.length)
        layer.lastElementChild!.remove();
      while (layer.children.length < placed.length) {
        const stone = document.createElement("div");
        stone.className =
          "absolute h-2 rounded-full bg-foreground/30 shadow-sm";
        layer.append(stone);
      }
      placed.forEach(({ left, top }, index) => {
        (layer.children[index] as HTMLElement).style.cssText =
          `left:${left}px;top:${top}px;width:${STONE_WIDTH}px`;
      });
    }
    for (const [index, { left, top }] of placed.entries()) {
      ledges.push({
        element: layer.children[index]!,
        surface: "plate",
        left,
        right: left + STONE_WIDTH,
        top,
      });
    }
    // Keep standing on the same element after a layout change: follow it, or fall if it's gone.
    if (support === "floor") y = floor;
    else if (support) {
      const current = support.element;
      const moved = ledges.find((ledge) => ledge.element === current);
      if (moved) y = moved.top;
      setSupport(moved);
      if (!moved) sinceGround = 0;
    }
  };

  const setSupport = (next: Ledge | "floor" | undefined) => {
    const previous = support;
    support = next;
    const before =
      previous && previous !== "floor" ? previous.element : undefined;
    const after = next && next !== "floor" ? next.element : undefined;
    if (before === after) return;
    before?.dispatchEvent(new CustomEvent(PLATFORM_LEAVE, { bubbles: true }));
    after?.dispatchEvent(new CustomEvent(PLATFORM_ENTER, { bubbles: true }));
  };

  const centre = () => {
    const main = document.querySelector("main")?.getBoundingClientRect();
    return main ? main.left + window.scrollX + main.width / 2 : width / 2;
  };

  const surfaceOf = (ledge: Ledge | "floor" | undefined): Surface =>
    ledge && ledge !== "floor" ? ledge.surface : "concrete";

  const jump = () => {
    const grounded = support !== undefined || sinceGround < COYOTE;
    if (!grounded && airJumps === 0) return false;
    if (!grounded) airJumps -= 1;
    vy = grounded ? -JUMP : -JUMP * 0.9;
    sinceGround = COYOTE;
    jumpHeld = true;
    setSupport(undefined);
    options.sound?.("jump", "concrete", grounded ? 1 : 0.3);
    return true;
  };

  const step = (dt: number) => {
    clock += dt;
    if (dirty) measure();

    // Walk or run towards the held direction.
    const direction = Number(controls.right) - Number(controls.left);
    const speed = controls.walk ? WALK : RUN;
    const target = direction * speed;
    vx += Math.sign(target - vx) * Math.min(Math.abs(target - vx), ACCEL * dt);
    if (direction) facing = direction > 0 ? 1 : -1;
    x = Math.min(Math.max(x + vx * dt, HALF_WIDTH), width - HALF_WIDTH);

    // Jumps: buffered presses, coyote time, one air jump, and a shorter hop on early release.
    jumpBuffer =
      controls.jump && !jumpHeld ? BUFFER : Math.max(jumpBuffer - dt, 0);
    if (jumpBuffer > 0 && jump()) jumpBuffer = 0;
    if (!controls.jump) {
      if (jumpHeld && vy < -JUMP * 0.45) vy = -JUMP * 0.45;
      jumpHeld = false;
    }

    // Drop through the ledge underfoot.
    if (controls.down && support && support !== "floor") {
      ignored = { element: support.element, until: clock + DROP };
      setSupport(undefined);
      sinceGround = COYOTE;
    }

    if (support) {
      // Walked off the edge?
      if (
        support !== "floor" &&
        (x + HALF_WIDTH < support.left || x - HALF_WIDTH > support.right)
      ) {
        setSupport(undefined);
        sinceGround = 0;
      }
    } else {
      sinceGround += dt;
      const previous = y;
      vy = Math.min(vy + GRAVITY * dt, MAX_FALL);
      y += vy * dt;
      if (vy >= 0) {
        // Land on the highest ledge crossed this step.
        let landing: Ledge | undefined;
        for (const ledge of ledges) {
          if (ledge.top < previous || ledge.top > y) continue;
          if (x + HALF_WIDTH < ledge.left || x - HALF_WIDTH > ledge.right)
            continue;
          if (
            ignored &&
            ignored.element === ledge.element &&
            clock < ignored.until
          )
            continue;
          if (!landing || ledge.top < landing.top) landing = ledge;
        }
        const hit: Ledge | "floor" | undefined =
          landing ?? (y >= floor ? "floor" : undefined);
        if (hit) {
          options.sound?.(
            "land",
            surfaceOf(hit),
            Math.min(vy / MAX_FALL + 0.2, 1),
          );
          y = hit === "floor" ? floor : hit.top;
          vy = 0;
          airJumps = AIR_JUMPS;
          sinceGround = 0;
          setSupport(hit);
        }
      }
    }

    // Footsteps while moving on the ground; a dance after standing still a while.
    if (support && Math.abs(vx) > 40) {
      stepTimer -= dt;
      if (stepTimer <= 0) {
        stepTimer = controls.walk ? 0.45 : 0.3;
        options.sound?.("step", surfaceOf(support), controls.walk ? 0.5 : 0.8);
      }
    } else stepTimer = 0;
    idle = support && !direction ? idle + dt : 0;
  };

  const pose = (): Pose =>
    !support
      ? "air"
      : Math.abs(vx) > 40
        ? controls.walk
          ? "walk"
          : "run"
        : idle > 6
          ? "dance"
          : "stand";

  // Keep the player between 30% and 65% of the viewport height.
  const follow = () => {
    const height = window.innerHeight;
    const top = window.scrollY;
    const feet = y - top;
    let target = top;
    if (feet < height * 0.3) target = y - height * 0.3;
    else if (feet > height * 0.65) target = y - height * 0.65;
    if (target === top) return;
    const next = options.reducedMotion ? target : top + (target - top) * 0.2;
    window.scrollTo({ top: Math.round(next), behavior: "instant" });
  };

  let frame = 0;
  let last = 0;
  let accumulated = 0;
  const loop = (now: number) => {
    // Layout changes that resize no observed box (a scroll lock released, content swapped in place)
    // still change the document's size: re-measure on any change.
    const root = document.documentElement;
    if (root.scrollHeight !== floor || root.scrollWidth !== width) dirty = true;
    accumulated += Math.min((now - last) / 1000, 0.25);
    last = now;
    while (accumulated >= STEP) {
      step(STEP);
      accumulated -= STEP;
    }
    options.draw(x, y, facing, pose(), support ? 0 : vy);
    follow();
    frame = requestAnimationFrame(loop);
  };

  const invalidate = () => {
    dirty = true;
  };
  const resize = new ResizeObserver(invalidate);
  // Changes inside the stone layer are the engine's own; anything else may move a ledge.
  const mutations = new MutationObserver((records) => {
    if (records.some((record) => !layer.contains(record.target))) invalidate();
  });
  const listening = new AbortController();

  return {
    controls,
    /** Starts at the bottom of the page, in view. */
    start() {
      document.body.append(layer);
      measure();
      x = centre();
      y = floor;
      setSupport("floor");
      resize.observe(document.documentElement);
      resize.observe(document.body);
      mutations.observe(document.body, {
        subtree: true,
        childList: true,
        attributes: true,
        attributeFilter: ["data-platform", "hidden", "data-open", "class"],
      });
      addEventListener("resize", invalidate, listening);
      // Images and fonts that load later move things too.
      addEventListener("load", invalidate, { ...listening, capture: true });
      last = performance.now();
      frame = requestAnimationFrame(loop);
    },
    stop() {
      cancelAnimationFrame(frame);
      resize.disconnect();
      mutations.disconnect();
      listening.abort();
      setSupport(undefined);
      layer.remove();
    },
  };
}

export type Engine = ReturnType<typeof createEngine>;
