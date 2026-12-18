const COLORS = ["#FFD700", "#FFA500", "#FFFF00", "#FFFFFF", "#FF6B35"];

/** Two bursts from the lower corners, angled inwards: plain elements on the Web Animations API. */
export function celebrate(count = 60) {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const layer = document.createElement("div");
  layer.setAttribute("aria-hidden", "true");
  layer.style.cssText =
    "position:fixed;inset:0;pointer-events:none;z-index:120;overflow:hidden";
  document.body.append(layer);
  const animations = [0, 1].flatMap((side) =>
    Array.from({ length: count }, () => {
      const piece = document.createElement("i");
      const size = 6 + Math.random() * 6;
      piece.style.cssText = `position:absolute;top:75%;${side ? "right" : "left"}:0;width:${size}px;height:${size * 0.6}px;background:${COLORS[Math.floor(Math.random() * COLORS.length)]};border-radius:1px`;
      layer.append(piece);
      // 60° from the left corner, 120° from the right, with 55° of spread.
      const angle = ((60 + (Math.random() - 0.5) * 55) * Math.PI) / 180;
      const speed = 0.45 + Math.random() * 0.45;
      const dx = Math.cos(angle) * speed * innerWidth * (side ? -1 : 1);
      const dy = -Math.sin(angle) * speed * innerHeight * 0.9;
      const spin = (Math.random() - 0.5) * 1440;
      return piece.animate(
        [
          { transform: "translate(0, 0) rotate(0deg)", opacity: 1 },
          {
            transform: `translate(${dx}px, ${dy}px) rotate(${spin / 2}deg)`,
            opacity: 1,
            offset: 0.45,
          },
          {
            transform: `translate(${dx * 1.2}px, ${dy + innerHeight * 0.6}px) rotate(${spin}deg)`,
            opacity: 0,
          },
        ],
        {
          duration: 2200 + Math.random() * 1200,
          easing: "cubic-bezier(.2,.6,.4,1)",
          fill: "forwards",
        },
      );
    }),
  );
  Promise.all(animations.map((animation) => animation.finished)).finally(() =>
    layer.remove(),
  );
}
