import type { SkillChallenge } from '../../../math/arcade/skillGames';
import {
  clamp,
  drawCloud,
  drawHero,
  drawRoundedRect,
  drawStarPath,
  easeInOutQuad,
  easeOutCubic,
  lerp,
  spawnBurst,
  type HeroMood,
  type Particle,
} from '../canvasUtils';
import type { SkillScene, SkillSceneContext } from '../sceneTypes';

const WATER_Y = 392;
const GROUND_Y = 374;
const TOWER_TOP = 312;

type Phase = 'idle' | 'aiming' | 'flying' | 'won' | 'missed';

export class MultiplicationCannonScene implements SkillScene {
  private ctxInfo: SkillSceneContext;
  private challenge!: SkillChallenge;
  private phase: Phase = 'idle';
  private time = 0;
  private phaseTime = 0;
  private submitted = 0;

  private readonly cannonX = 165;
  private readonly cannonY = 340;
  private readonly targetX = 695;
  private readonly targetY = 265;
  private readonly gravity = 520;
  private readonly correctAngleDeg = 42;

  private currentAngleDeg = 28;
  private startAngleDeg = 28;
  private targetAngleDeg = 42;
  private recoil = 0;

  private ballX = 0;
  private ballY = 0;
  private ballVx = 0;
  private ballVy = 0;
  private flightTime = 0;
  private trail: { x: number; y: number }[] = [];
  private targetHit = false;

  private particles: Particle[] = [];
  private onComplete?: (won: boolean) => void;
  private statusTag = '';

  constructor(ctxInfo: SkillSceneContext) {
    this.ctxInfo = ctxInfo;
  }

  reset(challenge: SkillChallenge): void {
    this.challenge = challenge;
    this.phase = 'idle';
    this.phaseTime = 0;
    this.submitted = 0;
    this.currentAngleDeg = 28;
    this.recoil = 0;
    this.trail = [];
    this.targetHit = false;
    this.particles = [];
    this.statusTag = '';
  }

  playAttempt(
    submitted: number,
    challenge: SkillChallenge,
    onComplete: (won: boolean) => void
  ): void {
    this.challenge = challenge;
    this.submitted = submitted;
    this.onComplete = onComplete;
    this.startAngleDeg = this.currentAngleDeg;
    this.trail = [];
    this.recoil = 0;
    this.statusTag = '';

    if (submitted === challenge.answer) {
      this.targetAngleDeg = this.correctAngleDeg;
    } else if (submitted < challenge.answer) {
      const offset = clamp((challenge.answer - submitted) * 1.4, 14, 24);
      this.targetAngleDeg = this.correctAngleDeg - offset;
    } else {
      const offset = clamp((submitted - challenge.answer) * 1.4, 14, 26);
      this.targetAngleDeg = this.correctAngleDeg + offset;
    }

    this.phase = 'aiming';
    this.phaseTime = 0;
  }

  private launchBall(): void {
    const radCorrect = (this.correctAngleDeg * Math.PI) / 180;
    const muzzleLen = 54;
    const mx = this.cannonX + Math.cos(radCorrect) * muzzleLen;
    const my = this.cannonY - Math.sin(radCorrect) * muzzleLen;
    const dx = this.targetX - mx;
    const dy = this.targetY - my;
    const tHit = Math.sqrt((dy + dx * Math.tan(radCorrect)) / (0.5 * this.gravity));
    const v0 = dx / (Math.cos(radCorrect) * tHit);

    const shotRad = (this.targetAngleDeg * Math.PI) / 180;
    this.ballX = this.cannonX + Math.cos(shotRad) * muzzleLen;
    this.ballY = this.cannonY - Math.sin(shotRad) * muzzleLen;
    this.ballVx = v0 * Math.cos(shotRad);
    this.ballVy = -v0 * Math.sin(shotRad);
    this.flightTime = 0;
    this.recoil = 14;

    // Muzzle flash & smoke
    spawnBurst(this.particles, this.ballX, this.ballY, 16, ['#F97316', '#FACC15', '#E2E8F0'], {
      speedMin: 60,
      speedMax: 180,
      angleMin: -shotRad - 0.6,
      angleMax: -shotRad + 0.6,
      gravity: 40,
      life: 0.55,
      sizeMin: 4,
      sizeMax: 9,
    });
  }

  update(dt: number, reducedMotion: boolean): void {
    this.time += dt;
    this.phaseTime += dt;
    this.recoil = Math.max(0, this.recoil - dt * 28);

    const aimDur = reducedMotion ? 0.15 : 0.6;

    if (this.phase === 'aiming') {
      const p = clamp(this.phaseTime / aimDur, 0, 1);
      this.currentAngleDeg = lerp(
        this.startAngleDeg,
        this.targetAngleDeg,
        easeInOutQuad(p)
      );
      if (p >= 1) {
        this.currentAngleDeg = this.targetAngleDeg;
        this.launchBall();
        this.phase = 'flying';
        this.phaseTime = 0;
      }
    } else if (this.phase === 'flying') {
      const stepDt = reducedMotion ? dt * 2.2 : dt;
      this.flightTime += stepDt;
      this.ballVy += this.gravity * stepDt;
      this.ballX += this.ballVx * stepDt;
      this.ballY += this.ballVy * stepDt;

      if (this.trail.length === 0 || Math.hypot(
        this.ballX - this.trail[this.trail.length - 1].x,
        this.ballY - this.trail[this.trail.length - 1].y
      ) > 16) {
        this.trail.push({ x: this.ballX, y: this.ballY });
      }

      // Check hit with target
      const dist = Math.hypot(this.ballX - this.targetX, this.ballY - this.targetY);
      if (this.submitted === this.challenge.answer && dist < 26) {
        this.targetHit = true;
        this.phase = 'won';
        this.phaseTime = 0;
        this.statusTag =
          this.ctxInfo.locale === 'es-AR' ? '¡Blanco perfecto!' : 'Direct hit!';
        spawnBurst(this.particles, this.targetX, this.targetY, 30, ['#FFC933', '#F97316', '#15803D', '#FFFFFF'], {
          shape: 'star',
          speedMin: 90,
          speedMax: 260,
          life: 1.0,
          sizeMin: 5,
          sizeMax: 10,
        });
        this.particles.push({
          x: this.targetX,
          y: this.targetY,
          vx: 0,
          vy: 0,
          size: 10,
          color: '#FFC933',
          alpha: 1,
          life: 0,
          maxLife: 0.55,
          gravity: 0,
          shape: 'ring',
        });
        this.onComplete?.(true);
      } else if (this.ballY > 395 || this.ballX > 880) {
        // Missed!
        if (this.ballY > 395) {
          spawnBurst(this.particles, this.ballX, 392, 14, ['#38BDF8', '#BAE6FD', '#FFFFFF'], {
            speedMin: 40,
            speedMax: 130,
            angleMin: -Math.PI,
            angleMax: 0,
            life: 0.65,
          });
        }
        this.phase = 'missed';
        this.phaseTime = 0;
        this.statusTag =
          this.submitted < this.challenge.answer
            ? this.ctxInfo.locale === 'es-AR'
              ? '¡Ángulo muy bajo!'
              : 'Angle too low!'
            : this.ctxInfo.locale === 'es-AR'
              ? '¡Ángulo muy alto!'
              : 'Angle too high!';
      }
    } else if (this.phase === 'missed') {
      if (this.phaseTime > 0.9) {
        this.phase = 'idle';
        this.statusTag = '';
        this.onComplete?.(false);
      }
    }

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const pt = this.particles[i];
      pt.life += dt;
      if (pt.life >= pt.maxLife) {
        this.particles.splice(i, 1);
      } else {
        pt.vy += pt.gravity * dt;
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
      }
    }
  }

  render(ctx: CanvasRenderingContext2D, w: number, h: number): void {
    this.drawBackdrop(ctx, w, h);
    this.drawWater(ctx, w, h);
    this.drawHill(ctx, h);
    this.drawTower(ctx, h);
    this.drawTarget(ctx);

    // Protractor arc behind cannon
    ctx.save();
    ctx.strokeStyle = 'rgba(28, 36, 67, 0.25)';
    ctx.lineWidth = 2;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.arc(this.cannonX, this.cannonY, 72, -Math.PI / 2, 0);
    ctx.stroke();
    ctx.restore();

    // Dotted trajectory trail
    ctx.fillStyle = 'rgba(28, 36, 67, 0.35)';
    for (const pt of this.trail) {
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, 3.5, 0, Math.PI * 2);
      ctx.fill();
    }

    // Hero next to cannon (with aviator goggles!)
    const mood: HeroMood =
      this.phase === 'won' ? 'happy' : this.phase === 'missed' ? 'oops' : 'idle';
    drawHero(ctx, this.ctxInfo.hero, {
      x: 82,
      y: GROUND_Y,
      scale: 0.9,
      mood,
      time: this.time,
      facing: 1,
      goggles: true,
    });

    // Cannon barrel
    const rad = (this.currentAngleDeg * Math.PI) / 180;
    ctx.save();
    ctx.translate(
      this.cannonX - Math.cos(rad) * this.recoil,
      this.cannonY + Math.sin(rad) * this.recoil
    );
    ctx.rotate(-rad);
    ctx.fillStyle = '#334155';
    drawRoundedRect(ctx, -14, -15, 68, 30, 10);
    ctx.fill();
    ctx.fillStyle = '#FFC933';
    drawRoundedRect(ctx, 44, -17, 12, 34, 4);
    ctx.fill();
    ctx.strokeStyle = '#1C2443';
    ctx.lineWidth = 2.5;
    drawRoundedRect(ctx, -14, -15, 68, 30, 10);
    ctx.stroke();
    ctx.restore();

    // Cannon carriage & wheel
    ctx.fillStyle = '#92400E';
    drawRoundedRect(ctx, this.cannonX - 24, this.cannonY + 2, 48, 20, 6);
    ctx.fill();
    ctx.fillStyle = '#451A03';
    ctx.beginPath();
    ctx.arc(this.cannonX, this.cannonY + 18, 17, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FFC933';
    ctx.beginPath();
    ctx.arc(this.cannonX, this.cannonY + 18, 6, 0, Math.PI * 2);
    ctx.fill();

    // Angle badge
    ctx.fillStyle = '#1C2443';
    drawRoundedRect(ctx, this.cannonX - 33, this.cannonY - 68, 72, 34, 17);
    ctx.fill();
    ctx.fillStyle = '#FFC933';
    ctx.font = '800 20px Nunito, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`${Math.round(this.currentAngleDeg)}°`, this.cannonX + 3, this.cannonY - 51);

    // Cannonball in flight
    if (this.phase === 'flying') {
      ctx.fillStyle = '#1C2443';
      ctx.beginPath();
      ctx.arc(this.ballX, this.ballY, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FFC933';
      ctx.beginPath();
      ctx.arc(this.ballX - 3, this.ballY - 3, 3, 0, Math.PI * 2);
      ctx.fill();
    }

    // Particles
    for (const p of this.particles) {
      const progress = p.life / p.maxLife;
      ctx.save();
      ctx.globalAlpha = clamp(1 - progress, 0, 1);
      if (p.shape === 'ring') {
        ctx.strokeStyle = p.color;
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size + progress * 52, 0, Math.PI * 2);
        ctx.stroke();
      } else if (p.shape === 'star') {
        ctx.fillStyle = p.color;
        drawStarPath(ctx, p.x, p.y, 5, p.size, p.size * 0.45);
        ctx.fill();
      } else {
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // Status tag
    if (this.statusTag) {
      ctx.save();
      ctx.font = '800 22px Nunito, sans-serif';
      const tw = ctx.measureText(this.statusTag).width + 40;
      ctx.fillStyle = this.phase === 'won' ? '#15803D' : '#C2410C';
      drawRoundedRect(ctx, w / 2 - tw / 2, 18, tw, 44, 22);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(this.statusTag, w / 2, 40);
      ctx.restore();
    }
  }

  private drawBackdrop(ctx: CanvasRenderingContext2D, w: number, h: number): void {
    const sky = ctx.createLinearGradient(0, 0, 0, WATER_Y);
    sky.addColorStop(0, '#7DD3FC');
    sky.addColorStop(1, '#E0F2FE');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);

    // Sun
    ctx.fillStyle = 'rgba(255, 201, 51, 0.25)';
    ctx.beginPath();
    ctx.arc(560, 78, 46, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FFD966';
    ctx.beginPath();
    ctx.arc(560, 78, 30, 0, Math.PI * 2);
    ctx.fill();

    const drift = (this.time * 14) % (w + 180);
    drawCloud(ctx, drift - 90, 68, 0.85, 0.85);
    drawCloud(ctx, ((drift + 420) % (w + 180)) - 90, 118, 0.65, 0.7);

    // Distant hills on the far shore
    ctx.fillStyle = '#A7D8B8';
    ctx.beginPath();
    ctx.moveTo(0, WATER_Y);
    ctx.bezierCurveTo(120, 300, 260, 330, 380, 350);
    ctx.bezierCurveTo(480, 320, 600, 300, 720, 340);
    ctx.bezierCurveTo(780, 320, 820, 330, w, 335);
    ctx.lineTo(w, WATER_Y);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#86C9A0';
    ctx.beginPath();
    ctx.moveTo(240, WATER_Y);
    ctx.bezierCurveTo(330, 350, 430, 345, 520, 372);
    ctx.bezierCurveTo(580, 360, 640, 362, 700, WATER_Y);
    ctx.closePath();
    ctx.fill();
  }

  private drawWater(ctx: CanvasRenderingContext2D, w: number, h: number): void {
    const water = ctx.createLinearGradient(0, WATER_Y, 0, h);
    water.addColorStop(0, '#38BDF8');
    water.addColorStop(1, '#0369A1');
    ctx.fillStyle = water;
    ctx.beginPath();
    ctx.moveTo(0, WATER_Y);
    for (let x = 0; x <= w; x += 10) {
      ctx.lineTo(x, WATER_Y + Math.sin(x * 0.045 + this.time * 2) * 2);
    }
    ctx.lineTo(w, h);
    ctx.lineTo(0, h);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    for (let i = 0; i < 6; i++) {
      const wx = 290 + i * 58 + Math.sin(this.time * 1.6 + i) * 8;
      const wy = WATER_Y + 14 + (i % 3) * 11;
      ctx.beginPath();
      ctx.moveTo(wx, wy);
      ctx.quadraticCurveTo(wx + 9, wy - 4, wx + 18, wy);
      ctx.stroke();
    }
    ctx.lineCap = 'butt';
  }

  private drawHill(ctx: CanvasRenderingContext2D, h: number): void {
    const traceHill = (): void => {
      ctx.beginPath();
      ctx.moveTo(0, GROUND_Y - 6);
      ctx.bezierCurveTo(70, GROUND_Y - 10, 180, GROUND_Y - 8, 225, GROUND_Y + 4);
      ctx.bezierCurveTo(262, GROUND_Y + 14, 285, WATER_Y - 2, 312, h);
      ctx.lineTo(0, h);
      ctx.closePath();
    };
    // Earth cliff edge, then grass on top
    ctx.fillStyle = '#B45309';
    traceHill();
    ctx.fill();
    ctx.save();
    traceHill();
    ctx.clip();
    // Grass layer: the top curve and the same curve shifted down
    ctx.fillStyle = '#22C55E';
    ctx.beginPath();
    ctx.moveTo(0, GROUND_Y - 6);
    ctx.bezierCurveTo(70, GROUND_Y - 10, 180, GROUND_Y - 8, 225, GROUND_Y + 4);
    ctx.bezierCurveTo(250, GROUND_Y + 11, 266, GROUND_Y + 20, 276, GROUND_Y + 30);
    ctx.bezierCurveTo(240, GROUND_Y + 22, 180, GROUND_Y + 14, 0, GROUND_Y + 14);
    ctx.closePath();
    ctx.fill();
    // Earth texture
    ctx.fillStyle = 'rgba(69, 26, 3, 0.18)';
    for (const [sx, sy, r] of [[40, 32, 5], [110, 40, 4], [170, 30, 6], [230, 44, 4], [70, 54, 3]]) {
      ctx.beginPath();
      ctx.arc(sx, GROUND_Y + sy, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    ctx.strokeStyle = '#15803D';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(0, GROUND_Y - 6);
    ctx.bezierCurveTo(70, GROUND_Y - 10, 180, GROUND_Y - 8, 225, GROUND_Y + 4);
    ctx.stroke();
    // Small grass tufts
    ctx.fillStyle = '#15803D';
    for (const gx of [30, 128, 206]) {
      ctx.beginPath();
      ctx.moveTo(gx, GROUND_Y - 6);
      ctx.lineTo(gx + 4, GROUND_Y - 16);
      ctx.lineTo(gx + 8, GROUND_Y - 6);
      ctx.lineTo(gx + 12, GROUND_Y - 13);
      ctx.lineTo(gx + 15, GROUND_Y - 5);
      ctx.closePath();
      ctx.fill();
    }
  }

  private drawTower(ctx: CanvasRenderingContext2D, h: number): void {
    const left = 650;
    const right = 740;
    const top = TOWER_TOP;

    // Rocks at the waterline
    ctx.fillStyle = '#475569';
    ctx.beginPath();
    ctx.ellipse(695, WATER_Y + 8, 72, 16, 0, Math.PI, 0);
    ctx.fill();

    // Tower body
    ctx.fillStyle = '#94A3B8';
    ctx.fillRect(left, top, right - left, h - top);
    ctx.strokeStyle = '#64748B';
    ctx.lineWidth = 2;
    for (let row = 0; top + 14 + row * 22 < h; row++) {
      const y = top + 14 + row * 22;
      ctx.beginPath();
      ctx.moveTo(left, y);
      ctx.lineTo(right, y);
      ctx.stroke();
      const offset = row % 2 === 0 ? 0 : 15;
      for (let x = left + 15 + offset; x < right; x += 30) {
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x, Math.min(y + 22, h));
        ctx.stroke();
      }
    }
    ctx.strokeStyle = '#1C2443';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(left, top, right - left, h - top + 4);

    // Battlements
    ctx.fillStyle = '#64748B';
    for (let i = 0; i < 4; i++) {
      const bx = left - 6 + i * 28;
      drawRoundedRect(ctx, bx, top - 14, 18, 16, 3);
      ctx.fill();
      ctx.stroke();
    }
    ctx.fillStyle = '#64748B';
    drawRoundedRect(ctx, left - 8, top - 2, right - left + 16, 12, 4);
    ctx.fill();
    ctx.stroke();

    // Flag
    ctx.strokeStyle = '#1C2443';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(right - 2, top - 14);
    ctx.lineTo(right - 2, top - 66);
    ctx.stroke();
    const wave = Math.sin(this.time * 4) * 4;
    ctx.fillStyle = '#EF4444';
    ctx.beginPath();
    ctx.moveTo(right - 1, top - 66);
    ctx.quadraticCurveTo(right + 18, top - 62 + wave, right + 32, top - 58);
    ctx.lineTo(right - 1, top - 48);
    ctx.closePath();
    ctx.fill();
  }

  private drawTarget(ctx: CanvasRenderingContext2D): void {
    if (this.targetHit) return;
    const tx = this.targetX;
    const ty = this.targetY;
    // Post holding the target on the tower
    ctx.fillStyle = '#92400E';
    ctx.fillRect(tx - 4, ty + 20, 8, TOWER_TOP - 14 - (ty + 20));
    ctx.fillStyle = '#C2410C';
    ctx.beginPath();
    ctx.arc(tx, ty, 24, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FFF8EC';
    ctx.beginPath();
    ctx.arc(tx, ty, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FFC933';
    drawStarPath(ctx, tx, ty, 5, 11, 5);
    ctx.fill();
    ctx.strokeStyle = '#1C2443';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(tx, ty, 24, 0, Math.PI * 2);
    ctx.stroke();
  }
}
