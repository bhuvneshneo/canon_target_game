import { updatePosition } from "./Physics";
import { circleCollision } from "./Collision";
import gameConfig from "../config/gameConfig.json";


export type Projectile = {
  x: number;
  y: number;
  velocity: { vx: number; vy: number };
  radius: number;
  active: boolean;
};

export type Target = {
  id: number;
  x: number;
  y: number;
  radius: number;
  hit: boolean;
};

export class Game {
  cannonAngle = 0;
  projectiles: Projectile[] = [];
  targets: Target[];

  constructor(targets: Target[]) {
    this.targets = targets;
  }

  setAngle(angle: number) {
    this.cannonAngle = angle;
  }

shoot(x: number, y: number, power = 1) {
  const rawSpeed = gameConfig.baseSpeed * power * gameConfig.powerMultiplier;

  const speed = Math.min(
    Math.max(rawSpeed, gameConfig.minSpeed),
    gameConfig.maxSpeed
  );

  this.projectiles.push({
    x,
    y,
    radius: 5,
    active: true,
    velocity: {
      vx: Math.cos(this.cannonAngle) * speed,
      vy: Math.sin(this.cannonAngle) * speed,
    },
  });
}

  update() {
    this.projectiles.forEach((p) => {
      if (!p.active) return;

      const next = updatePosition(p.x, p.y, p.velocity);
      p.x = next.x;
      p.y = next.y;

      this.targets.forEach((t) => {
        if (
          !t.hit &&
          circleCollision(p.x, p.y, p.radius, t.x, t.y, t.radius)
        ) {
          t.hit = true;
          p.active = false;
        }
      });
    });
  }
}
