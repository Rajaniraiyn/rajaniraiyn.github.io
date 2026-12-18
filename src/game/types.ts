export const GameElement = { PLATFORM: "platform" } as const;
export type GameElement = (typeof GameElement)[keyof typeof GameElement];

export const COLLISION = {
  NONE: 0,
  TOP: 1 << 0,
  BOTTOM: 1 << 1,
  LEFT: 1 << 2,
  RIGHT: 1 << 3,
  VERTICAL: (1 << 0) | (1 << 1),
  HORIZONTAL: (1 << 2) | (1 << 3),
  ALL: (1 << 0) | (1 << 1) | (1 << 2) | (1 << 3),
} as const;

export type CollisionMask = (typeof COLLISION)[keyof typeof COLLISION];

export type CollisionSides = Partial<{
  top: boolean;
  bottom: boolean;
  left: boolean;
  right: boolean;
}>;

export interface PassThroughConfig {
  upward?: boolean | undefined;
  downward?: boolean | undefined;
  leftward?: boolean | undefined;
  rightward?: boolean | undefined;
}

export interface GameRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export const GameSoundEvent = {
  LAND: "land",
  JUMP: "jump",
  FALL: "fall",
  FOOTSTEP: "footstep",
  COLLIDE: "collide",
} as const;
export type GameSoundEvent =
  (typeof GameSoundEvent)[keyof typeof GameSoundEvent];

export const GameSurface = {
  DEFAULT: "default",
  WOOD: "wood",
  METAL: "metal",
  GLASS: "glass",
  CARPET: "carpet",
  CONCRETE: "concrete",
  GRASS: "grass",
  SNOW: "snow",
  BELL: "bell",
  PLATE: "plate",
} as const;
export type GameSurface = (typeof GameSurface)[keyof typeof GameSurface];

export type GameNode = HTMLElement | SVGElement;

export interface GameSoundSupport {
  element: GameNode;
  type: GameElement;
  rect: GameRect;
  surface: GameSurface;
}

export interface GameSoundPayload {
  type: GameSoundEvent;
  dt: number;
  position: { x: number; y: number };
  velocity: { x: number; y: number };
  intensity?: number | undefined;
  support: GameSoundSupport | null;
  meta?: Record<string, unknown> | undefined;
}

export type GameSoundHandler = (
  event: GameSoundEvent,
  payload: GameSoundPayload,
) => void;

export interface GameSoundSpec {
  src: string;
  volume?: number | undefined;
  playbackRate?: number | undefined;
}

export type GameSoundDefinition =
  string | HTMLAudioElement | GameSoundSpec | GameSoundHandler;

export type GameSoundMap = Partial<Record<GameSoundEvent, GameSoundDefinition>>;

export interface GameOptions {
  footstepInterval?: number | undefined;
  onSound?: GameSoundHandler | undefined;
  soundMap?: GameSoundMap | undefined;
}

export type GameElementEventPayload = {
  element: GameNode;
  direction?: "left" | "right" | "top" | "bottom" | undefined;
  speed?: number | undefined;
  metadata?: Record<string, unknown> | undefined;
};

export type GameElementEventHandler = (
  payload: GameElementEventPayload,
) => void;

export type GameElementEvents = {
  onPlayerEnter?: GameElementEventHandler | undefined;
  onPlayerLeave?: GameElementEventHandler | undefined;
  onPlayerCollide?: GameElementEventHandler | undefined;
};

export type GameElementRegistration = {
  type: GameElement;
  collisionSides?: CollisionSides | undefined;
  collisionMask?: CollisionMask | undefined;
  passThrough?: PassThroughConfig | undefined;
  solid?: boolean | undefined;
  metadata?: Record<string, unknown> | undefined;
  surface?: GameSurface | undefined;
  events?: GameElementEvents | undefined;
};
