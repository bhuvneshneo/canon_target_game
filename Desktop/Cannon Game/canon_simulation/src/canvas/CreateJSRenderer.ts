import {
  Stage,
  Shape,
  Text,
  Container,
  Bitmap,
  Ticker,
} from "@createjs/easeljs";

import cannonImgSrc from "../assets/canon.png";
import ballImgSrc from "../assets/game.png";
import targetsData from "../config/targets.json";
import { Game } from "../engine/Game";
// import gameConfig from "../config/gameConfig.json";
// import { updatePosition } from "../engine/Physics";

type Ball = {
  sprite: Bitmap;
  projectileIndex: number;
};


export class CreateJSRenderer {
  private stage: Stage;
  private axisLayer: Shape;
  private labelLayer: Container;
  private game: Game;
  private targetShapes: Map<number, Shape> = new Map();
  private trajectoryLine = new Shape();

  private cannon!: Bitmap;
  private balls: Ball[] = [];


  private marginLeft = 60;
  private marginBottom = 60;
  private gridSize = 50;
  private cannonAngleOffset = 8; 
  private originX: number;
  private originY: number;

  private currentAngle = 0;
  
  constructor(canvas: HTMLCanvasElement) {
    this.stage = new Stage(canvas);

    this.axisLayer = new Shape();
    this.labelLayer = new Container();

    this.stage.addChild(this.axisLayer, this.labelLayer);

    this.originX = this.marginLeft;
    this.originY = canvas.height - this.marginBottom;

    this.drawAxes(canvas.width, canvas.height);
    this.createCannon();
    this.stage.addChild(this.trajectoryLine);

    this.game = new Game(
  targetsData.map(t => ({
    ...t,
    hit: false,
    x: this.originX + t.x,
    y: this.originY - t.y,
  }))
);

this.createTargets();

    Ticker.framerate = 60;
    Ticker.addEventListener("tick", this.update);

    this.stage.update();
  }


  private createTargets() {
  this.game.targets.forEach(t => {
    const shape = new Shape();
    shape.graphics.beginFill("#e53935").drawCircle(0, 0, t.radius);
    shape.x = t.x;
    shape.y = t.y;
    this.targetShapes.set(t.id, shape);
    this.stage.addChild(shape);
  });
}

  private drawAxes(width: number, height: number) {
    const g = this.axisLayer.graphics;
    g.clear();

    g.setStrokeStyle(2).beginStroke("#222");
    g.moveTo(this.originX, 0);
    g.lineTo(this.originX, this.originY);
    g.moveTo(this.originX, this.originY);
    g.lineTo(width, this.originY);
    g.endStroke();

    let yMeters = 0;
    for (let y = this.originY; y >= 0; y -= this.gridSize) {
      g.setStrokeStyle(1).beginStroke("#555");
      g.moveTo(this.originX - 5, y);
      g.lineTo(this.originX + 5, y);
      g.endStroke();

      const label = new Text(`${yMeters} m`, "12px Arial", "#333");
      label.textAlign = "right";
      label.x = this.originX - 10;
      label.y = y - 6;
      this.labelLayer.addChild(label);

      yMeters += 50;
    }

    let xMeters = 0;
    for (let x = this.originX; x <= width; x += this.gridSize) {
      g.setStrokeStyle(1).beginStroke("#555");
      g.moveTo(x, this.originY - 5);
      g.lineTo(x, this.originY + 5);
      g.endStroke();

      const label = new Text(`${xMeters} m`, "12px Arial", "#333");
      label.textAlign = "center";
      label.x = x;
      label.y = this.originY + 10;
      this.labelLayer.addChild(label);

      xMeters += 50;
    }
  }

 

  private createCannon() {
    const img = new Image();
    img.src = cannonImgSrc;

    img.onload = () => {
      this.cannon = new Bitmap(img);

      this.cannon.regX = img.width * 0.15;
      this.cannon.regY = img.height / 2;

      this.cannon.scaleX = 0.2;
      this.cannon.scaleY = 0.2;

      this.cannon.x = this.originX;
      this.cannon.y = this.originY;

      this.stage.addChild(this.cannon);
      this.stage.update();
    };
  }

// private drawTrajectory() {
//   const g = this.trajectoryLine.graphics;
//   g.clear();

//   const speed = gameConfig.baseSpeed;
//   const muzzle = this.cannon.localToGlobal(
//     this.cannon.image.width - this.cannon.regX,
//     0
//   );

//   let position = {
//     x: muzzle.x,
//     y: muzzle.y,
//   };

//   let velocity = {
//     vx: Math.cos(this.currentAngle) * speed,
//     vy: Math.sin(this.currentAngle) * speed,
//   };

//   g.setStrokeStyle(1)
//     .beginStroke("rgba(0,0,0,0.4)")
//     .moveTo(position.x, position.y);

//   for (let i = 0; i < 120; i++) {
//     const next = updatePosition(
//       position.x,
//       position.y,
//       velocity
//     );

//     position = next;
//     g.lineTo(position.x, position.y);

//     // stop at X-axis (ground)
//     if (position.y >= this.originY) break;
//   }

//   g.endStroke();
// }


  rotateCannon(screenX: number, screenY: number) {
const dx = screenX - this.originX;
const dy = screenY - this.originY; 

this.currentAngle = Math.atan2(dy, dx);
this.game.setAngle(this.currentAngle);

// this.cannon.rotation = (this.currentAngle * 180) / Math.PI;
// this.drawTrajectory();

this.cannon.rotation =
  (this.currentAngle * 180) / Math.PI + this.cannonAngleOffset;


    this.stage.update();
    // this.drawTrajectory();
  }




shoot() {
  const muzzle = this.cannon.localToGlobal(
    this.cannon.image.width - this.cannon.regX,
    0
  );

  const projectileIndex = this.game.projectiles.length;
this.game.shoot(muzzle.x, muzzle.y, 1); 


  const img = new Image();
  img.src = ballImgSrc;

  img.onload = () => {
    const ball = new Bitmap(img);

    ball.regX = img.width / 60;
    ball.regY = img.height / 60;

    ball.x = muzzle.x 
    ball.y = muzzle.y 

    ball.scaleX = 0.05;
    ball.scaleY = 0.05;

    this.balls.push({
      sprite: ball,
      projectileIndex,
    });

    this.stage.addChild(ball);
  };
  this.trajectoryLine.graphics.clear();

}


private update = () => {

  this.game.update();

  this.balls.forEach((b) => {
    const p = this.game.projectiles[b.projectileIndex];
    if (!p || !p.active) return;

    b.sprite.x = p.x;
    b.sprite.y = p.y;
  });


  this.game.targets.forEach((t) => {
    if (t.hit) {
      const shape = this.targetShapes.get(t.id);
      shape?.graphics
        .clear()
        .beginFill("#999")
        .drawCircle(0, 0, t.radius);
    }
  });

  this.stage.update();
};


}
