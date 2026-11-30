import type { SkillChallenge } from '../../../math/arcade/skillGames';
import {
  clamp,
  drawHero,
  drawRoundedRect,
  drawStarPath,
  easeInOutQuad,
  lerp,
  spawnBurst,
  type HeroMood,
  type Particle,
} from '../canvasUtils';
import type { SkillScene, SkillSceneContext } from '../sceneTypes';

type Phase = 'idle' | 'charging' | 'crossing' | 'won' | 'fizzle';

export class ChainGearBridgeScene implements SkillScene {
  private ctxInfo: SkillSceneContext;
  private challenge!: SkillChallenge;
  private phase: Phase = 'idle';
  private time = 0;
  private phaseTime = 0;
  private submitted = 0;

  private chargeStage = 0; // 0..3
  private bridgeAlpha = 0;
  private heroX = 112;
  private gearAngle = 0;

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
    this.chargeStage = 0;
    this.bridgeAlpha = 0;
    this.heroX = 112;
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
    this.chargeStage = 0;
    this.bridgeAlpha = 0;
    this.statusTag = '';
    this.phase = 'charging';
    this.phaseTime = 0;
  }

  update(dt: number, reducedMotion: boolean): void {
    this.time += dt;
    this.phaseTime += dt;

    const spinSpeed =
      this.phase === 'charging' || this.phase === 'crossing' || this.phase === 'won'
        ? 2.8
        : 0.35;
    this.gearAngle += dt * spinSpeed;

    const chargeDur = reducedMotion ? 0.25 : 1.05;
    const crossDur = reducedMotion ? 0.2 : 1.25;

    if (this.phase === 'charging') {
      const p = clamp(this.phaseTime / chargeDur, 0, 1);
      this.chargeStage = p * 3;
      if (p >= 1) {
        if (this.submitted === this.challenge.answer) {
          this.bridgeAlpha = 1;
          this.phase = 'crossing';
          this.phaseTime = 0;
          this.statusTag =
            this.ctxInfo.locale === 'es-AR' ? '¡Puente activado!' : 'Bridge powered!';
          spawnBurst(this.particles, 420, 175, 22, ['#A855F7', '#38BDF8', '#FFC933'], {
            shape: 'star',
            speedMin: 70,
            speedMax: 190,
          });
        } else {
          this.phase = 'fizzle';
          this.phaseTime = 0;
          this.statusTag =
            this.submitted < this.challenge.answer
              ? this.ctxInfo.locale === 'es-AR'
                ? '¡Falta energía!'
                : 'Not enough power!'
              : this.ctxInfo.locale === 'es-AR'
                ? '¡Sobrecarga!'
                : 'Overload!';
          spawnBurst(this.particles, 535, 175, 14, ['#C2410C', '#F97316', '#FFC933'], {
            speedMin: 50,
            speedMax: 150,
            life: 0.65,
          });
        }
      }
    } else if (this.phase === 'crossing') {
      const p = clamp(this.phaseTime / crossDur, 0, 1);
      this.heroX = lerp(112, 725, easeInOutQuad(p));
      if (p >= 1) {
        this.phase = 'won';
        this.phaseTime = 0;
        spawnBurst(this.particles, 725, 285, 26, ['#FFC933', '#22C55E', '#A855F7'], {
          shape: 'star',
          speedMin: 80,
          speedMax: 220,
          life: 1.0,
        });
        this.onComplete?.(true);
      }
    } else if (this.phase === 'fizzle') {
      if (this.phaseTime > 0.95) {
        this.phase = 'idle';
        this.chargeStage = 0;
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
    const deckY = 330;
    this.drawTwilight(ctx, w, h);
    this.drawChasm(ctx, w, h, deckY);
    this.drawMachineFrame(ctx, deckY);

    // 3 Interlocking Gears above the chasm
    const gears = [
      { x: 305, y: 175, r: 44, teeth: 10, dir: 1, color: '#38BDF8' },
      { x: 420, y: 155, r: 52, teeth: 12, dir: -1, color: '#FFC933' },
      { x: 535, y: 175, r: 44, teeth: 10, dir: 1, color: '#A855F7' },
    ];

    gears.forEach((g, idx) => {
      const lit = this.chargeStage >= idx + 0.6;
      this.drawGear(
        ctx,
        g.x,
        g.y,
        g.r,
        g.teeth,
        this.gearAngle * g.dir,
        lit ? g.color : '#64748B',
        lit
      );
    });

    // Left & Right rocky cliffs with stone caps
    this.drawCliff(ctx, -4, 210, deckY, h);
    this.drawCliff(ctx, 630, w + 4, deckY, h);

    // Glowing portal gate on the right cliff
    const won = this.phase === 'won';
    const portalColor = won ? '#22C55E' : '#A855F7';
    const glow = ctx.createRadialGradient(735, deckY - 30, 4, 735, deckY - 30, 52);
    glow.addColorStop(0, portalColor + 'AA');
    glow.addColorStop(1, portalColor + '00');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(735, deckY - 30, 52, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#64748B';
    ctx.beginPath();
    ctx.moveTo(688, deckY);
    ctx.lineTo(688, deckY - 44);
    ctx.arc(735, deckY - 44, 47, Math.PI, 0);
    ctx.lineTo(782, deckY);
    ctx.lineTo(768, deckY);
    ctx.lineTo(768, deckY - 44);
    ctx.arc(735, deckY - 44, 33, 0, Math.PI, true);
    ctx.lineTo(702, deckY);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#1C2443';
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.fillStyle = portalColor + '66';
    ctx.beginPath();
    ctx.moveTo(702, deckY);
    ctx.lineTo(702, deckY - 44);
    ctx.arc(735, deckY - 44, 33, Math.PI, 0);
    ctx.lineTo(768, deckY);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = portalColor;
    ctx.beginPath();
    ctx.arc(735, deckY - 91, 6, 0, Math.PI * 2);
    ctx.fill();

    // Bridge anchor posts
    for (const ax of [200, 632]) {
      ctx.fillStyle = '#94A3B8';
      drawRoundedRect(ctx, ax, deckY - 22, 10, 26, 3);
      ctx.fill();
      ctx.strokeStyle = '#1C2443';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = this.bridgeAlpha > 0 ? '#38BDF8' : '#475569';
      ctx.beginPath();
      ctx.arc(ax + 5, deckY - 24, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // Energy Bridge across the chasm
    if (this.bridgeAlpha > 0) {
      ctx.save();
      ctx.fillStyle = '#38BDF8';
      drawRoundedRect(ctx, 205, deckY, 430, 14, 7);
      ctx.fill();
      ctx.fillStyle = '#E0F2FE';
      drawRoundedRect(ctx, 210, deckY + 4, 420, 6, 3);
      ctx.fill();
      ctx.restore();
    } else {
      ctx.save();
      ctx.setLineDash([8, 8]);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(210, deckY + 7);
      ctx.lineTo(630, deckY + 7);
      ctx.stroke();
      ctx.restore();
    }

    // Hero
    const mood: HeroMood =
      this.phase === 'crossing'
        ? 'walking'
        : this.phase === 'won'
          ? 'happy'
          : this.phase === 'fizzle'
            ? 'oops'
            : 'idle';
    drawHero(ctx, this.ctxInfo.hero, {
      x: this.heroX,
      y: deckY,
      scale: 0.9,
      mood,
      time: this.time,
      facing: 1,
    });

    // Particles
    for (const pt of this.particles) {
      const progress = pt.life / pt.maxLife;
      ctx.save();
      ctx.globalAlpha = clamp(1 - progress, 0, 1);
      if (pt.shape === 'star') {
        ctx.fillStyle = pt.color;
        drawStarPath(ctx, pt.x, pt.y, 5, pt.size, pt.size * 0.45);
        ctx.fill();
      } else {
        ctx.fillStyle = pt.color;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // Status tag
    if (this.statusTag) {
      ctx.save();
      ctx.font = '800 22px Nunito, sans-serif';
      const tw = ctx.measureText(this.statusTag).width + 40;
      ctx.fillStyle =
        this.phase === 'crossing' || this.phase === 'won' ? '#15803D' : '#C2410C';
      drawRoundedRect(ctx, w / 2 - tw / 2, 18, tw, 44, 22);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(this.statusTag, w / 2, 40);
      ctx.restore();
    }
  }

  private drawGear(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    r: number,
    teeth: number,
    angle: number,
    color: string,
    lit: boolean
  ): void {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(angle);

    ctx.fillStyle = color;
    for (let i = 0; i < teeth; i++) {
      ctx.save();
      ctx.rotate((i * Math.PI * 2) / teeth);
      drawRoundedRect(ctx, -6, -r - 9, 12, 14, 3);
      ctx.fill();
      ctx.restore();
    }

    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#1C2443';
    ctx.lineWidth = 3;
    ctx.stroke();

    // Spoke cut-outs
    ctx.fillStyle = 'rgba(28, 36, 67, 0.35)';
    for (let i = 0; i < 4; i++) {
      ctx.save();
      ctx.rotate((i * Math.PI) / 2 + Math.PI / 4);
      ctx.beginPath();
      ctx.ellipse(r * 0.6, 0, r * 0.2, r * 0.13, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    ctx.fillStyle = lit ? '#FFFFFF' : '#334155';
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#1C2443';
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.fillStyle = '#1C2443';
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.1, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  private drawTwilight(ctx: CanvasRenderingContext2D, w: number, h: number): void {
    const bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, '#1E1B4B');
    bg.addColorStop(0.6, '#4C3A7A');
    bg.addColorStop(1, '#7C4D8A');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Stars
    for (let i = 0; i < 24; i++) {
      const sx = ((i * 173) % (w - 40)) + 20;
      const sy = ((i * 79) % 150) + 14;
      const tw = 0.35 + 0.25 * Math.sin(this.time * 2 + i);
      ctx.fillStyle = `rgba(255, 255, 255, ${tw})`;
      ctx.beginPath();
      ctx.arc(sx, sy, (i % 2) + 1, 0, Math.PI * 2);
      ctx.fill();
    }

    // Moon
    ctx.fillStyle = 'rgba(254, 240, 138, 0.2)';
    ctx.beginPath();
    ctx.arc(110, 72, 40, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FEF3C7';
    ctx.beginPath();
    ctx.arc(110, 72, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(203, 181, 120, 0.45)';
    ctx.beginPath();
    ctx.arc(102, 66, 5, 0, Math.PI * 2);
    ctx.arc(118, 80, 4, 0, Math.PI * 2);
    ctx.fill();

    // Distant mountains
    ctx.fillStyle = '#3B2F63';
    ctx.beginPath();
    ctx.moveTo(0, 300);
    const peaks = [[90, 220], [170, 270], [260, 200], [360, 260], [470, 210], [560, 265], [660, 205], [760, 255], [w, 225]];
    for (const [x, y] of peaks) ctx.lineTo(x, y);
    ctx.lineTo(w, h);
    ctx.lineTo(0, h);
    ctx.closePath();
    ctx.fill();
  }

  private drawChasm(ctx: CanvasRenderingContext2D, w: number, h: number, deckY: number): void {
    const depth = ctx.createLinearGradient(0, deckY, 0, h);
    depth.addColorStop(0, '#2A2152');
    depth.addColorStop(1, '#0B0A1F');
    ctx.fillStyle = depth;
    ctx.fillRect(180, deckY + 10, 480, h - deckY);
    // Mist drifting in the chasm
    for (let i = 0; i < 3; i++) {
      const mx = 240 + i * 150 + Math.sin(this.time * 0.6 + i * 2) * 20;
      ctx.fillStyle = 'rgba(196, 181, 253, 0.07)';
      ctx.beginPath();
      ctx.ellipse(mx, h - 40 + i * 6, 90, 18, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  private drawMachineFrame(ctx: CanvasRenderingContext2D, deckY: number): void {
    // Struts from the cliffs up to the gear plate
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 10;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(190, deckY);
    ctx.lineTo(262, 228);
    ctx.moveTo(650, deckY);
    ctx.lineTo(578, 228);
    ctx.stroke();
    ctx.lineCap = 'butt';

    // Back plate holding the gears
    ctx.fillStyle = '#1E293B';
    drawRoundedRect(ctx, 236, 92, 368, 140, 18);
    ctx.fill();
    ctx.strokeStyle = '#1C2443';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = '#64748B';
    for (const [rx, ry] of [[252, 108], [588, 108], [252, 216], [588, 216]]) {
      ctx.beginPath();
      ctx.arc(rx, ry, 4, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  private drawCliff(ctx: CanvasRenderingContext2D, x0: number, x1: number, topY: number, h: number): void {
    ctx.fillStyle = '#475569';
    ctx.fillRect(x0, topY + 12, x1 - x0, h - topY);
    // Rock texture
    ctx.fillStyle = 'rgba(15, 23, 42, 0.25)';
    for (let i = 0; i < 8; i++) {
      const rx = x0 + 14 + ((i * 47) % (x1 - x0 - 28));
      const ry = topY + 34 + ((i * 29) % (h - topY - 40));
      ctx.beginPath();
      ctx.ellipse(rx, ry, 10 + (i % 3) * 4, 5, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    // Stone cap blocks
    ctx.fillStyle = '#94A3B8';
    ctx.fillRect(x0, topY, x1 - x0, 14);
    ctx.strokeStyle = '#1C2443';
    ctx.lineWidth = 2;
    ctx.strokeRect(x0, topY, x1 - x0, 14);
    for (let bx = x0 + 36; bx < x1; bx += 36) {
      ctx.beginPath();
      ctx.moveTo(bx, topY);
      ctx.lineTo(bx, topY + 14);
      ctx.stroke();
    }
  }

}
