import type { SkillChallenge } from '../../../math/arcade/skillGames';
import {
  clamp,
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

type Phase = 'idle' | 'distributing' | 'rolling' | 'won' | 'resetting';

export class DivisionGondolaScene implements SkillScene {
  private ctxInfo: SkillSceneContext;
  private challenge!: SkillChallenge;
  private phase: Phase = 'idle';
  private time = 0;
  private phaseTime = 0;
  private submitted = 0;

  private cartCounts: number[] = [];
  private targetCartCounts: number[] = [];
  private hopperRemaining = 0;
  private trainOffsetX = 0;
  private flyingGems: {
    sx: number;
    sy: number;
    tx: number;
    ty: number;
    t: number;
    dur: number;
    cartIdx: number;
  }[] = [];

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
    this.cartCounts = Array.from({ length: challenge.b }, () => 0);
    this.targetCartCounts = [...this.cartCounts];
    this.hopperRemaining = challenge.a;
    this.trainOffsetX = 0;
    this.flyingGems = [];
    this.particles = [];
    this.statusTag = '';
  }

  playAttempt(
    submitted: number,
    challenge: SkillChallenge,
    onComplete: (won: boolean) => void
  ): void {
    this.challenge = challenge;
    this.submitted = Math.max(0, submitted);
    this.onComplete = onComplete;
    this.cartCounts = Array.from({ length: challenge.b }, () => 0);
    this.hopperRemaining = challenge.a;
    this.flyingGems = [];
    this.statusTag = '';

    // Compute how many gems each cart can actually get from the A available
    let pool = challenge.a;
    this.targetCartCounts = [];
    for (let i = 0; i < challenge.b; i++) {
      const give = Math.min(this.submitted, pool);
      this.targetCartCounts.push(give);
      pool -= give;
    }

    // Spawn flying gem waves
    const totalToDrop = challenge.a - pool;
    const cartPositions = this.getCartPositions(challenge.b);
    let delayStep = 0;
    const perCart = Array.from({ length: challenge.b }, () => 0);
    // Distribute round-robin visually
    let dropped = 0;
    while (dropped < totalToDrop) {
      let progressed = false;
      for (let i = 0; i < challenge.b; i++) {
        if (perCart[i] < this.targetCartCounts[i]) {
          perCart[i]++;
          dropped++;
          const cx = cartPositions[i].x;
          const cy = cartPositions[i].y;
          this.flyingGems.push({
            sx: 420 + (Math.random() - 0.5) * 24,
            sy: 118,
            tx: cx,
            ty: cy - 12,
            t: -delayStep * 0.025,
            dur: 0.36,
            cartIdx: i,
          });
          delayStep++;
          progressed = true;
        }
      }
      if (!progressed) break;
    }

    this.phase = 'distributing';
    this.phaseTime = 0;
  }

  private getCartPositions(count: number): { x: number; y: number; w: number }[] {
    const startX = 115;
    const availW = 460;
    const gap = 10;
    const cartW = Math.min(68, (availW - gap * (count - 1)) / count);
    const totalW = count * cartW + (count - 1) * gap;
    const baseLeft = startX + (availW - totalW) / 2;
    const res: { x: number; y: number; w: number }[] = [];
    for (let i = 0; i < count; i++) {
      res.push({
        x: baseLeft + i * (cartW + gap) + cartW / 2,
        y: 336,
        w: cartW,
      });
    }
    return res;
  }

  update(dt: number, reducedMotion: boolean): void {
    this.time += dt;
    this.phaseTime += dt;

    if (this.phase === 'distributing') {
      const speedMul = reducedMotion ? 3.5 : 1;
      for (let i = this.flyingGems.length - 1; i >= 0; i--) {
        const g = this.flyingGems[i];
        g.t += dt * speedMul;
        if (g.t >= g.dur) {
          this.cartCounts[g.cartIdx]++;
          this.hopperRemaining = Math.max(0, this.hopperRemaining - 1);
          if (!reducedMotion) {
            spawnBurst(this.particles, g.tx, g.ty, 3, ['#A855F7', '#38BDF8', '#FFC933'], {
              speedMin: 20,
              speedMax: 70,
              life: 0.35,
              sizeMin: 2,
              sizeMax: 4,
            });
          }
          this.flyingGems.splice(i, 1);
        }
      }

      if (this.flyingGems.length === 0 && this.phaseTime > (reducedMotion ? 0.15 : 0.45)) {
        if (this.submitted === this.challenge.answer) {
          this.phase = 'rolling';
          this.phaseTime = 0;
          this.statusTag =
            this.ctxInfo.locale === 'es-AR' ? '¡Reparto exacto!' : 'Equal split!';
          spawnBurst(this.particles, 650, 315, 18, ['#15803D', '#FFC933', '#A855F7'], {
            shape: 'star',
            speedMin: 60,
            speedMax: 160,
          });
        } else {
          this.phase = 'resetting';
          this.phaseTime = 0;
          this.statusTag =
            this.submitted < this.challenge.answer
              ? this.ctxInfo.locale === 'es-AR'
                ? '¡Sobran gemas en la tolva!'
                : 'Gems left in hopper!'
              : this.ctxInfo.locale === 'es-AR'
                ? '¡No alcanzan para todos!'
                : 'Not enough gems for all carts!';
        }
      }
    } else if (this.phase === 'rolling') {
      const rollDur = reducedMotion ? 0.2 : 1.3;
      const p = clamp(this.phaseTime / rollDur, 0, 1);
      this.trainOffsetX = lerp(0, 740, easeInOutQuad(p));
      if (p >= 1) {
        this.phase = 'won';
        this.phaseTime = 0;
        this.onComplete?.(true);
      }
    } else if (this.phase === 'resetting') {
      if (this.phaseTime > 1.05) {
        this.cartCounts = Array.from({ length: this.challenge.b }, () => 0);
        this.hopperRemaining = this.challenge.a;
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
    this.drawMine(ctx, w, h);
    this.drawTunnelGate(ctx);
    this.drawHopper(ctx);

    // Train (Minecarts + Hero locomotive)
    ctx.save();
    ctx.translate(this.trainOffsetX, 0);

    const carts = this.getCartPositions(this.challenge.b);
    // Couplers
    ctx.strokeStyle = '#94A3B8';
    ctx.lineWidth = 4;
    if (carts.length > 0) {
      ctx.beginPath();
      ctx.moveTo(carts[0].x, 336);
      ctx.lineTo(carts[carts.length - 1].x + 70, 336);
      ctx.stroke();
    }

    // Draw each minecart
    carts.forEach((cart, idx) => {
      const count = this.cartCounts[idx] ?? 0;
      const isOk = this.phase === 'rolling' || this.phase === 'won';
      const left = cart.x - cart.w / 2;
      const top = cart.y - 36;
      // Tapered metal tub
      ctx.fillStyle = isOk ? '#15803D' : '#0B79C4';
      ctx.beginPath();
      ctx.moveTo(left, top);
      ctx.lineTo(left + cart.w, top);
      ctx.lineTo(left + cart.w - 6, cart.y);
      ctx.lineTo(left + 6, cart.y);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#1C2443';
      ctx.lineWidth = 2.5;
      ctx.stroke();
      // Rim
      ctx.fillStyle = '#94A3B8';
      drawRoundedRect(ctx, left - 3, top - 4, cart.w + 6, 7, 3);
      ctx.fill();
      ctx.stroke();
      // Rivets
      ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
      for (const rx of [left + 9, left + cart.w - 9]) {
        ctx.beginPath();
        ctx.arc(rx, cart.y - 7, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }

      // Wheels with hubs
      for (const wx of [cart.x - cart.w * 0.28, cart.x + cart.w * 0.28]) {
        ctx.fillStyle = '#0F172A';
        ctx.beginPath();
        ctx.arc(wx, cart.y + 8, 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#94A3B8';
        ctx.beginPath();
        ctx.arc(wx, cart.y + 8, 3, 0, Math.PI * 2);
        ctx.fill();
      }

      // Gem count inside cart
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '800 22px Nunito, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`${count}`, cart.x, cart.y - 16);
    });

    // Lead Hero Locomotive at the right end of carts
    const locoX = (carts[carts.length - 1]?.x ?? 520) + 64;
    const mood: HeroMood =
      this.phase === 'rolling' || this.phase === 'won'
        ? 'happy'
        : this.phase === 'resetting'
          ? 'oops'
          : 'idle';
    drawHero(ctx, this.ctxInfo.hero, {
      x: locoX,
      y: 316,
      scale: 0.72,
      mood,
      time: this.time,
      facing: 1,
    });
    // Locomotive body, chimney and headlight
    ctx.fillStyle = '#FFC933';
    drawRoundedRect(ctx, locoX - 30, 302, 60, 36, 8);
    ctx.fill();
    ctx.strokeStyle = '#1C2443';
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.fillStyle = '#C2410C';
    ctx.fillRect(locoX - 30, 322, 60, 6);
    ctx.fillStyle = '#334155';
    drawRoundedRect(ctx, locoX + 14, 284, 12, 20, 3);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#FEF08A';
    ctx.beginPath();
    ctx.arc(locoX + 30, 314, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    for (const wx of [locoX - 15, locoX + 15]) {
      ctx.fillStyle = '#0F172A';
      ctx.beginPath();
      ctx.arc(wx, 344, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#C2410C';
      ctx.beginPath();
      ctx.arc(wx, 344, 3.5, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();

    // Flying gems
    for (const g of this.flyingGems) {
      if (g.t < 0) continue;
      const p = clamp(g.t / g.dur, 0, 1);
      const gx = lerp(g.sx, g.tx, easeOutCubic(p));
      const gy = lerp(g.sy, g.ty, p) - Math.sin(p * Math.PI) * 35;
      ctx.fillStyle = '#C084FC';
      drawStarPath(ctx, gx, gy, 6, 7, 3.5);
      ctx.fill();
    }

    // Particles
    for (const p of this.particles) {
      const progress = p.life / p.maxLife;
      ctx.save();
      ctx.globalAlpha = clamp(1 - progress, 0, 1);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Status tag
    if (this.statusTag) {
      ctx.save();
      ctx.font = '800 22px Nunito, sans-serif';
      const tw = ctx.measureText(this.statusTag).width + 40;
      ctx.fillStyle = this.phase === 'rolling' || this.phase === 'won' ? '#15803D' : '#C2410C';
      drawRoundedRect(ctx, w / 2 - tw / 2, 16, tw, 44, 22);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(this.statusTag, w / 2, 38);
      ctx.restore();
    }
  }

  private drawMine(ctx: CanvasRenderingContext2D, w: number, h: number): void {
    const bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, '#1E1B4B');
    bg.addColorStop(1, '#3B3470');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Back rock wall layers
    ctx.fillStyle = '#2A2560';
    ctx.beginPath();
    ctx.moveTo(0, 150);
    const ridge = [[70, 120], [140, 160], [230, 130], [300, 170], [560, 160], [630, 120], [720, 150], [790, 118], [w, 140]];
    for (const [x, y] of ridge) ctx.lineTo(x, y);
    ctx.lineTo(w, h);
    ctx.lineTo(0, h);
    ctx.closePath();
    ctx.fill();

    // Jagged ceiling
    ctx.fillStyle = '#16133A';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(w, 0);
    for (let x = w; x >= 0; x -= 40) {
      const y = 18 + ((x * 7) % 23) + (x % 80 === 0 ? 14 : 0);
      ctx.lineTo(x, y);
      ctx.lineTo(x - 20, y - 10);
    }
    ctx.closePath();
    ctx.fill();

    // Glowing crystal clusters on the walls
    const crystals: [number, number, string][] = [
      [70, 210, '#C084FC'],
      [250, 190, '#38BDF8'],
      [600, 200, '#C084FC'],
      [690, 170, '#38BDF8'],
    ];
    for (const [cx, cy, color] of crystals) {
      const glow = ctx.createRadialGradient(cx, cy, 2, cx, cy, 34);
      glow.addColorStop(0, color + '66');
      glow.addColorStop(1, color + '00');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(cx, cy, 34, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = color;
      for (const [dx, hgt, wid] of [[-9, 22, 7], [0, 30, 8], [9, 18, 6]]) {
        ctx.beginPath();
        ctx.moveTo(cx + dx - wid, cy + 10);
        ctx.lineTo(cx + dx, cy + 10 - hgt);
        ctx.lineTo(cx + dx + wid, cy + 10);
        ctx.closePath();
        ctx.fill();
      }
    }

    // Timber support frames
    for (const fx of [40, 560]) {
      ctx.fillStyle = '#6B4F35';
      ctx.fillRect(fx, 150, 14, 206);
      ctx.fillRect(fx + 130, 150, 14, 206);
      ctx.fillRect(fx - 8, 142, 160, 14);
      ctx.strokeStyle = '#1C2443';
      ctx.lineWidth = 2;
      ctx.strokeRect(fx, 150, 14, 206);
      ctx.strokeRect(fx + 130, 150, 14, 206);
      ctx.strokeRect(fx - 8, 142, 160, 14);
    }

    // Lanterns on a wire
    ctx.strokeStyle = '#0F172A';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 40);
    ctx.quadraticCurveTo(170, 80, 340, 44);
    ctx.moveTo(500, 44);
    ctx.quadraticCurveTo(670, 80, w, 40);
    ctx.stroke();
    for (const [lx, ly] of [[170, 62], [670, 62]]) {
      const flick = 0.85 + Math.sin(this.time * 6 + lx) * 0.08;
      const glow = ctx.createRadialGradient(lx, ly + 10, 2, lx, ly + 10, 46);
      glow.addColorStop(0, `rgba(255, 201, 51, ${0.45 * flick})`);
      glow.addColorStop(1, 'rgba(255, 201, 51, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(lx, ly + 10, 46, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#334155';
      ctx.fillRect(lx - 7, ly, 14, 4);
      ctx.fillStyle = '#FFD966';
      drawRoundedRect(ctx, lx - 6, ly + 4, 12, 16, 4);
      ctx.fill();
    }

    // Floor with ballast
    ctx.fillStyle = '#334155';
    ctx.fillRect(0, 358, w, h - 358);
    ctx.fillStyle = 'rgba(148, 163, 184, 0.25)';
    for (let i = 0; i < 40; i++) {
      const px = (i * 97) % w;
      const py = 372 + ((i * 31) % 60);
      ctx.beginPath();
      ctx.arc(px, py, 2 + (i % 3), 0, Math.PI * 2);
      ctx.fill();
    }
    // Sleepers and rail
    ctx.fillStyle = '#6B4F35';
    for (let tx = 8; tx < w; tx += 34) {
      ctx.fillRect(tx, 356, 22, 9);
    }
    ctx.fillStyle = '#CBD5E1';
    ctx.fillRect(0, 352, w, 5);
    ctx.fillStyle = '#64748B';
    ctx.fillRect(0, 357, w, 2);
  }

  private drawTunnelGate(ctx: CanvasRenderingContext2D): void {
    const gateOpen = this.phase === 'rolling' || this.phase === 'won';
    // Dark tunnel mouth in a timber arch
    ctx.fillStyle = '#0B0A1F';
    ctx.beginPath();
    ctx.moveTo(742, 352);
    ctx.lineTo(742, 250);
    ctx.quadraticCurveTo(785, 214, 828, 250);
    ctx.lineTo(828, 352);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#6B4F35';
    ctx.lineWidth = 12;
    ctx.stroke();
    ctx.strokeStyle = '#1C2443';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Gate bars slide up when the track unlocks
    if (!gateOpen) {
      ctx.strokeStyle = '#94A3B8';
      ctx.lineWidth = 5;
      for (let gx = 756; gx <= 816; gx += 15) {
        ctx.beginPath();
        ctx.moveTo(gx, 246);
        ctx.lineTo(gx, 350);
        ctx.stroke();
      }
    }

    // Signal light on a post
    ctx.fillStyle = '#334155';
    ctx.fillRect(712, 262, 6, 90);
    drawRoundedRect(ctx, 703, 232, 24, 34, 6);
    ctx.fill();
    ctx.strokeStyle = '#1C2443';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = gateOpen ? '#22C55E' : '#EF4444';
    ctx.beginPath();
    ctx.arc(715, 249, 8, 0, Math.PI * 2);
    ctx.fill();
  }

  private drawHopper(ctx: CanvasRenderingContext2D): void {
    // Chains from the ceiling
    ctx.strokeStyle = '#94A3B8';
    ctx.lineWidth = 3;
    ctx.setLineDash([5, 3]);
    ctx.beginPath();
    ctx.moveTo(370, 0);
    ctx.lineTo(370, 44);
    ctx.moveTo(470, 0);
    ctx.lineTo(470, 44);
    ctx.stroke();
    ctx.setLineDash([]);

    // Metal hopper body
    ctx.fillStyle = '#475569';
    ctx.beginPath();
    ctx.moveTo(352, 42);
    ctx.lineTo(488, 42);
    ctx.lineTo(452, 110);
    ctx.lineTo(388, 110);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#1C2443';
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.fillStyle = '#94A3B8';
    drawRoundedRect(ctx, 346, 36, 148, 10, 4);
    ctx.fill();
    ctx.stroke();
    // Chute
    ctx.fillStyle = '#334155';
    drawRoundedRect(ctx, 404, 108, 32, 12, 3);
    ctx.fill();
    ctx.stroke();

    // Gem count
    ctx.fillStyle = '#C084FC';
    drawStarPath(ctx, 396, 76, 6, 11, 6);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '800 26px Nunito, sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(`${this.hopperRemaining}`, 414, 77);
  }

}
