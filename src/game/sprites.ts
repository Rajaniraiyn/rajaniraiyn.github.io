// Animated WebP sprites at 2x their 80px display size, encoded from v3's APNGs (~12 MB to ~1.7 MB).
import cartwheeling from "@/assets/sprites/cartwheeling.webp?no-inline";
import dancing from "@/assets/sprites/dancing.webp?no-inline";
import runningRight from "@/assets/sprites/running-right.webp?no-inline";
import running from "@/assets/sprites/running.webp?no-inline";
import standing from "@/assets/sprites/standing.webp?no-inline";
import walkingRight from "@/assets/sprites/walking-right.webp?no-inline";
import walking from "@/assets/sprites/walking.webp?no-inline";

export const Sprite = {
  CARTWHEELING: cartwheeling,
  DANCING: dancing,
  RUNNING_RIGHT: runningRight,
  RUNNING_LEFT: running,
  STANDING: standing,
  WALKING_RIGHT: walkingRight,
  WALKING_LEFT: walking,
} as const;
