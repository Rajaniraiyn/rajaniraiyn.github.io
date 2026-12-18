// A small DOM platformer. The page is the level: every `[data-platform]` element's top edge is a
// one-way ledge (jump up through it, land on it, drop down with ↓), and the bottom of the document
// is the floor. Physics run at a fixed step, so jumps reach the same height at any frame rate.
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
const JUMP = 980; // px/s: reaches ~185px, ~350px with the air jump
const AIR_JUMPS = 1;
const MAX_FALL = 1500;
const COYOTE = 0.1; // s after leaving a ledge that a jump still counts as grounded
const BUFFER = 0.12; // s before landing that a jump press is remembered
const HALF_WIDTH = 14; // the feet's half width, narrower than the 80px sprite
const DROP = 0.3; // s a dropped-through ledge is ignored

type Ledge = {
  element: Element;
  surface: Surface;
  left: number;
  right: number;
  top: number;
};

export type EngineOptions = {
  /** Draws the player: feet at (x, y) in document coordinates, facing left or right. */
  draw: (x: number, y: number, facing: -1 | 1, pose: Pose) => void;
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
      ledges.push({
        element,
        surface: element.dataset.platform as Surface,
        left: rect.left + scrollX,
        right: rect.right + scrollX,
        top: rect.top + scrollY,
      });
    }
    // Keep standing on the same element after a layout change: follow it, or fall if it's gone.
    if (support && support !== "floor") {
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

  const surfaceOf = (ledge: Ledge | "floor" | undefined): Surface =>
    ledge && ledge !== "floor" ? ledge.surface : "concrete";

  const jump = () => {
    const grounded = support !== undefined || sinceGround < COYOTE;
    if (!grounded && airJumps === 0) return false;
    if (!grounded) airJumps -= 1;
    vy = grounded ? -JUMP : -JUMP * 0.85;
    sinceGround = COYOTE;
    jumpHeld = true;
    setSupport(undefined);
    options.sound?.("jump", "concrete", 0.5);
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
    options.draw(x, y, facing, pose());
    follow();
    frame = requestAnimationFrame(loop);
  };

  const invalidate = () => {
    dirty = true;
  };
  const resize = new ResizeObserver(invalidate);
  const mutations = new MutationObserver(invalidate);
  const listening = new AbortController();

  return {
    controls,
    /** Starts at the bottom of the page, in view. */
    start() {
      measure();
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
    },
  };
}

export type Engine = ReturnType<typeof createEngine>;
