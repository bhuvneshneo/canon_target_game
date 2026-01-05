import gameConfig from "../config/gameConfig.json";

export interface Velocity {
  vx: number;
  vy: number;
}

export function updatePosition(
  x: number,
  y: number,
  velocity: Velocity
) {
  velocity.vy += gameConfig.gravity;

  return {
    x: x + velocity.vx,
    y: y + velocity.vy,
  };
}
