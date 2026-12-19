import {
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  inject,
  viewChild,
} from '@angular/core';
import { PRESET_MOVE_NAMES, degToRad } from '../../data/dance-presets';
import { AvatarPose } from '../../models/avatar.models';
import { DanceStudioService } from '../../services/dance-studio.service';

@Component({
  selector: 'app-stage-canvas',
  standalone: true,
  templateUrl: './stage-canvas.component.html',
})
export class StageCanvasComponent {
  protected readonly studio = inject(DanceStudioService);
  protected readonly presetMoves = PRESET_MOVE_NAMES;

  private readonly destroyRef = inject(DestroyRef);
  private readonly canvasRef =
    viewChild.required<ElementRef<HTMLCanvasElement>>('stageCanvas');
  private readonly containerRef =
    viewChild.required<ElementRef<HTMLDivElement>>('canvasContainer');

  private ctx: CanvasRenderingContext2D | null = null;
  private rafId: number | null = null;
  private resizeObserver: ResizeObserver | null = null;

  constructor() {
    afterNextRender(() => {
      const canvas = this.canvasRef().nativeElement;
      const container = this.containerRef().nativeElement;
      this.ctx = canvas.getContext('2d');

      this.resizeCanvas();

      if (typeof ResizeObserver !== 'undefined') {
        this.resizeObserver = new ResizeObserver(() => this.resizeCanvas());
        this.resizeObserver.observe(container);
      }

      const loop = (timestamp: number) => {
        const pose = this.studio.tick(timestamp);
        const rect = container.getBoundingClientRect();
        this.drawStage(rect.width, rect.height, pose);
        this.drawAvatar(rect.width, rect.height, pose);
        this.rafId = requestAnimationFrame(loop);
      };

      this.rafId = requestAnimationFrame(loop);
    });

    this.destroyRef.onDestroy(() => {
      if (this.rafId !== null) {
        cancelAnimationFrame(this.rafId);
      }
      this.resizeObserver?.disconnect();
    });
  }

  protected onSpeedInput(event: Event): void {
    const value = Number((event.target as HTMLInputElement).value);
    this.studio.setSpeed(value);
  }

  private resizeCanvas(): void {
    const canvas = this.canvasRef().nativeElement;
    const container = this.containerRef().nativeElement;
    if (!this.ctx) return;

    const rect = container.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  private drawRoundedLimb(
    x: number,
    y: number,
    length: number,
    width: number,
    color: string,
    borderColor = '#0f172a',
  ): void {
    const ctx = this.ctx;
    if (!ctx) return;
    ctx.beginPath();
    ctx.roundRect(x - width / 2, y, width, length, width / 2);
    ctx.fillStyle = color;
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = borderColor;
    ctx.stroke();
  }

  private drawJointDot(
    x: number,
    y: number,
    r: number,
    color = '#38bdf8',
  ): void {
    const ctx = this.ctx;
    if (!ctx) return;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = '#0f172a';
    ctx.stroke();
  }

  private drawStage(width: number, height: number, pose: AvatarPose): void {
    const ctx = this.ctx;
    if (!ctx || width === 0 || height === 0) return;

    ctx.clearRect(0, 0, width, height);

    const centerX = width / 2;
    const floorY = height * 0.78;

    // Soft background spotlight gradient
    const bgGrad = ctx.createRadialGradient(
      centerX,
      floorY - 120,
      20,
      centerX,
      floorY - 100,
      Math.max(width, height) * 0.65,
    );
    bgGrad.addColorStop(0, 'rgba(56, 189, 248, 0.16)');
    bgGrad.addColorStop(0.5, 'rgba(139, 92, 246, 0.08)');
    bgGrad.addColorStop(1, 'rgba(11, 15, 25, 0)');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, width, height);

    // Perspective dance floor grid
    ctx.save();
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.12)';
    ctx.lineWidth = 1;
    for (let i = -8; i <= 8; i++) {
      ctx.beginPath();
      ctx.moveTo(centerX + i * 42, floorY - 18);
      ctx.lineTo(centerX + i * 95, height);
      ctx.stroke();
    }
    for (let j = 0; j < 6; j++) {
      const y = floorY - 18 + j * (j * 6 + 12);
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }
    ctx.restore();

    // Dynamic ground shadow under avatar
    const jumpHeight = Math.max(0, -pose.hipY);
    const shadowScale = Math.max(0.55, 1 - jumpHeight / 95);
    const shadowGrad = ctx.createRadialGradient(
      centerX + pose.hipX,
      floorY + 8,
      5,
      centerX + pose.hipX,
      floorY + 8,
      62 * shadowScale,
    );
    shadowGrad.addColorStop(0, 'rgba(0, 0, 0, 0.55)');
    shadowGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = shadowGrad;
    ctx.beginPath();
    ctx.ellipse(
      centerX + pose.hipX,
      floorY + 8,
      64 * shadowScale,
      15 * shadowScale,
      0,
      0,
      Math.PI * 2,
    );
    ctx.fill();
  }

  private drawAvatar(width: number, height: number, p: AvatarPose): void {
    const ctx = this.ctx;
    if (!ctx || width === 0 || height === 0) return;

    const baseScale = Math.min(width / 460, height / 420);
    const scale = Math.max(0.75, Math.min(1.18, baseScale));

    const hipAnchorX = width / 2 + p.hipX * scale;
    const hipAnchorY = height * 0.52 + p.hipY * scale;

    ctx.save();
    ctx.translate(hipAnchorX, hipAnchorY);
    ctx.scale(scale, scale);

    const suitPrimary = '#38bdf8';
    const suitSecondary = '#0284c7';
    const suitDark = '#1e293b';
    const skinColor = '#fed7aa';
    const accentColor = '#a855f7';

    const drawLeg = (
      offsetX: number,
      hipAngle: number,
      kneeAngle: number,
      isLeft: boolean,
    ) => {
      ctx.save();
      ctx.translate(offsetX, 6);
      ctx.rotate(degToRad(hipAngle));

      this.drawRoundedLimb(0, 0, 56, 22, isLeft ? '#334155' : '#273449');
      this.drawJointDot(0, 0, 5, '#64748b');

      ctx.translate(0, 52);
      ctx.rotate(degToRad(kneeAngle));
      this.drawRoundedLimb(0, 0, 54, 18, isLeft ? '#475569' : '#3b4a5e');
      this.drawJointDot(0, 0, 5, '#38bdf8');

      ctx.translate(0, 52);
      ctx.beginPath();
      ctx.roundRect(isLeft ? -22 : -10, -4, 32, 16, 8);
      ctx.fillStyle = accentColor;
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = '#0f172a';
      ctx.stroke();

      ctx.beginPath();
      ctx.roundRect(isLeft ? -22 : -10, 8, 32, 5, 3);
      ctx.fillStyle = '#f8fafc';
      ctx.fill();

      ctx.restore();
    };

    const drawArm = (
      offsetX: number,
      shoulderAngle: number,
      elbowAngle: number,
      isLeft: boolean,
    ) => {
      ctx.save();
      ctx.translate(offsetX, -62);
      ctx.rotate(degToRad(shoulderAngle));

      this.drawRoundedLimb(
        0,
        0,
        44,
        18,
        isLeft ? suitPrimary : suitSecondary,
      );
      this.drawJointDot(0, 0, 5, '#e0f2fe');

      ctx.translate(0, 40);
      ctx.rotate(degToRad(elbowAngle));
      this.drawRoundedLimb(0, 0, 40, 15, isLeft ? '#7dd3fc' : suitPrimary);
      this.drawJointDot(0, 0, 4.5, '#0f172a');

      ctx.translate(0, 40);
      ctx.beginPath();
      ctx.arc(0, 4, 9.5, 0, Math.PI * 2);
      ctx.fillStyle = skinColor;
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = '#0f172a';
      ctx.stroke();

      ctx.restore();
    };

    // 1. Legs behind pelvis
    drawLeg(-16, p.lHip, p.lKnee, true);
    drawLeg(16, p.rHip, p.rKnee, false);

    // 2. Pelvis
    ctx.beginPath();
    ctx.roundRect(-28, -10, 56, 26, 12);
    ctx.fillStyle = suitDark;
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#0f172a';
    ctx.stroke();

    // Belt accent
    ctx.beginPath();
    ctx.roundRect(-27, -10, 54, 8, 4);
    ctx.fillStyle = accentColor;
    ctx.fill();

    // 3. Torso
    ctx.save();
    ctx.rotate(degToRad(p.torso));

    // Back Arm
    drawArm(-32, p.lShoulder, p.lElbow, true);

    // Chest / Jacket
    const torsoGrad = ctx.createLinearGradient(-32, -74, 32, 0);
    torsoGrad.addColorStop(0, suitPrimary);
    torsoGrad.addColorStop(1, suitSecondary);
    ctx.beginPath();
    ctx.roundRect(-30, -72, 60, 68, 18);
    ctx.fillStyle = torsoGrad;
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#0f172a';
    ctx.stroke();

    // Chest emblem
    ctx.beginPath();
    ctx.arc(0, -40, 11, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255,255,255,0.25)';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(0, -40, 5, 0, Math.PI * 2);
    ctx.fillStyle = '#e0f2fe';
    ctx.fill();

    // Neck
    ctx.beginPath();
    ctx.roundRect(-9, -86, 18, 18, 6);
    ctx.fillStyle = '#fdba74';
    ctx.fill();
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2;
    ctx.stroke();

    // 4. Head
    ctx.save();
    ctx.translate(0, -84);
    ctx.rotate(degToRad(p.head));

    // Headphones / Ears
    ctx.beginPath();
    ctx.roundRect(-32, -32, 10, 20, 5);
    ctx.roundRect(22, -32, 10, 20, 5);
    ctx.fillStyle = accentColor;
    ctx.fill();
    ctx.stroke();

    // Head base
    ctx.beginPath();
    ctx.roundRect(-27, -50, 54, 52, 22);
    ctx.fillStyle = skinColor;
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#0f172a';
    ctx.stroke();

    // Hair / Cap tuft
    ctx.beginPath();
    ctx.arc(0, -46, 26, Math.PI, 0, false);
    ctx.lineTo(26, -38);
    ctx.quadraticCurveTo(0, -48, -26, -38);
    ctx.closePath();
    ctx.fillStyle = '#0f172a';
    ctx.fill();

    // Face Expressions
    const expr = p.expression || 'happy';
    ctx.fillStyle = '#0f172a';
    if (expr === 'cool') {
      ctx.beginPath();
      ctx.roundRect(-20, -32, 17, 11, 3);
      ctx.roundRect(3, -32, 17, 11, 3);
      ctx.fillStyle = '#0f172a';
      ctx.fill();
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-3, -27);
      ctx.lineTo(3, -27);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.arc(-10, -26, 3.8, 0, Math.PI * 2);
      ctx.fill();
      if (expr === 'wink') {
        ctx.beginPath();
        ctx.moveTo(6, -26);
        ctx.quadraticCurveTo(10, -30, 14, -26);
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 2.5;
        ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.arc(10, -26, 3.8, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Rosy cheeks
    ctx.fillStyle = 'rgba(244, 63, 94, 0.28)';
    ctx.beginPath();
    ctx.ellipse(-16, -18, 4.5, 2.8, 0, 0, Math.PI * 2);
    ctx.ellipse(16, -18, 4.5, 2.8, 0, 0, Math.PI * 2);
    ctx.fill();

    // Mouth
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    if (expr === 'wow') {
      ctx.fillStyle = '#0f172a';
      ctx.ellipse(0, -13, 5, 6.5, 0, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.arc(0, -18, 8.5, 0.15 * Math.PI, 0.85 * Math.PI, false);
      ctx.stroke();
    }

    ctx.restore(); // End head

    // Front Arm
    drawArm(32, p.rShoulder, p.rElbow, false);

    ctx.restore(); // End torso
    ctx.restore(); // End avatar
  }
}
