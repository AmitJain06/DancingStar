import { Injectable, computed, signal } from '@angular/core';
import {
  AvatarPose,
  DanceStep,
  Expression,
  JointKey,
  StudioMode,
  createNeutralPose,
} from '../models/avatar.models';
import {
  DANCE_MOVES,
  PRESET_MOVE_NAMES,
  interpolatePose,
} from '../data/dance-presets';

export interface SelectableMove {
  value: string;
  label: string;
  isCustom: boolean;
}

@Injectable({ providedIn: 'root' })
export class DanceStudioService {
  readonly mode = signal<StudioMode>('preset');
  readonly currentMove = signal<string>('Idle');
  readonly speed = signal<number>(1.0);
  readonly beatDisplay = signal<string>('1.0');

  readonly manualPose = signal<AvatarPose>(createNeutralPose());
  readonly customPoses = signal<Record<string, AvatarPose>>({});

  readonly program = signal<DanceStep[]>([
    { id: 1, name: 'Wave', beats: 4, type: 'preset' },
    { id: 2, name: 'Disco', beats: 4, type: 'preset' },
    { id: 3, name: 'Robot', beats: 4, type: 'preset' },
    { id: 4, name: 'Jumping Jacks', beats: 4, type: 'preset' },
  ]);

  readonly programPlaying = signal<boolean>(false);
  readonly programLoop = signal<boolean>(true);
  readonly activeStepIndex = signal<number>(-1);
  readonly inspectorOpen = signal<boolean>(true);
  readonly toastMessage = signal<string | null>(null);

  readonly statusInfo = computed<{ label: string; dotClass: string }>(() => {
    const m = this.mode();
    if (m === 'manual') {
      return { label: 'Manual Pose', dotClass: 'bg-amber-400' };
    }
    if (m === 'program' && this.programPlaying()) {
      const idx = this.activeStepIndex();
      const step = this.program()[idx];
      return {
        label: step ? `Program: ${step.name}` : 'Program',
        dotClass: 'bg-violet-400',
      };
    }
    return { label: this.currentMove(), dotClass: 'bg-emerald-400' };
  });

  readonly selectableMoves = computed<SelectableMove[]>(() => {
    const presets: SelectableMove[] = [
      'Wave',
      'Disco',
      'Robot',
      'Moonwalk',
      'Jumping Jacks',
      'Idle',
    ].map((name) => ({ value: name, label: name, isCustom: false }));

    const customs: SelectableMove[] = Object.keys(this.customPoses()).map(
      (name) => ({
        value: name,
        label: `★ ${name}`,
        isCustom: true,
      }),
    );

    return [...presets, ...customs];
  });

  private readonly currentPose: AvatarPose = createNeutralPose();
  private beatTime = 0;
  private lastTimestamp = 0;
  private stepBeatElapsed = 0;
  private nextId = 5;
  private toastTimer: ReturnType<typeof setTimeout> | null = null;

  showToast(message: string): void {
    this.toastMessage.set(message);
    if (this.toastTimer !== null) {
      clearTimeout(this.toastTimer);
    }
    this.toastTimer = setTimeout(() => {
      this.toastMessage.set(null);
    }, 2200);
  }

  selectPresetMove(move: string): void {
    if (!PRESET_MOVE_NAMES.includes(move as (typeof PRESET_MOVE_NAMES)[number])) {
      return;
    }
    this.mode.set('preset');
    this.currentMove.set(move);
    this.programPlaying.set(false);
    this.activeStepIndex.set(-1);
  }

  resetToIdle(): void {
    this.mode.set('preset');
    this.currentMove.set('Idle');
    this.programPlaying.set(false);
    this.activeStepIndex.set(-1);
    this.beatTime = 0;
    this.beatDisplay.set('1.0');
  }

  setSpeed(value: number): void {
    this.speed.set(Math.max(0.5, Math.min(2.0, value)));
  }

  toggleInspector(): void {
    this.inspectorOpen.update((open) => !open);
  }

  updateManualJoint(key: JointKey, value: number): void {
    this.manualPose.update((pose) => ({ ...pose, [key]: value }));
    this.mode.set('manual');
    this.programPlaying.set(false);
    this.activeStepIndex.set(-1);
  }

  setManualExpression(expression: Expression): void {
    this.manualPose.update((pose) => ({ ...pose, expression }));
    if (this.mode() !== 'manual') {
      this.mode.set('manual');
      this.programPlaying.set(false);
      this.activeStepIndex.set(-1);
    }
  }

  resetManualPose(): void {
    this.manualPose.set(createNeutralPose());
    this.mode.set('manual');
    this.programPlaying.set(false);
    this.activeStepIndex.set(-1);
  }

  saveCustomPose(rawName: string, rawBeats: number): void {
    const trimmed = rawName.trim();
    const count = Object.keys(this.customPoses()).length + 1;
    const name = trimmed || `Custom Pose ${count}`;
    const beats = Math.max(1, Math.min(16, Math.round(rawBeats) || 2));

    this.customPoses.update((poses) => ({
      ...poses,
      [name]: { ...this.manualPose() },
    }));

    this.program.update((steps) => [
      ...steps,
      { id: this.nextId++, name, beats, type: 'custom' },
    ]);

    this.showToast(`Saved "${name}" to sequence!`);
  }

  addProgramStep(moveName: string, rawBeats: number): void {
    const beats = Math.max(1, Math.min(16, Math.round(rawBeats) || 4));
    const isCustom = Boolean(this.customPoses()[moveName]);

    this.program.update((steps) => [
      ...steps,
      {
        id: this.nextId++,
        name: moveName,
        beats,
        type: isCustom ? 'custom' : 'preset',
      },
    ]);

    this.showToast(`Added "${moveName}" (${beats} beats)`);
  }

  removeProgramStep(index: number): void {
    this.program.update((steps) => steps.filter((_, i) => i !== index));
    const len = this.program().length;
    if (this.activeStepIndex() >= len) {
      this.activeStepIndex.set(len > 0 ? 0 : -1);
    }
  }

  moveProgramStep(index: number, direction: -1 | 1): void {
    const target = index + direction;
    const list = [...this.program()];
    if (target < 0 || target >= list.length) {
      return;
    }
    [list[index], list[target]] = [list[target], list[index]];
    this.program.set(list);
  }

  clearProgram(): void {
    this.program.set([]);
    this.programPlaying.set(false);
    this.activeStepIndex.set(-1);
    this.mode.set('preset');
    this.currentMove.set('Idle');
  }

  setProgramLoop(loop: boolean): void {
    this.programLoop.set(loop);
  }

  toggleProgramPlay(): void {
    if (this.programPlaying()) {
      this.programPlaying.set(false);
      this.mode.set('preset');
      this.activeStepIndex.set(-1);
      return;
    }

    if (this.program().length === 0) {
      this.showToast('Add at least one move to the program first!');
      return;
    }

    this.programPlaying.set(true);
    this.mode.set('program');
    this.activeStepIndex.set(0);
    this.stepBeatElapsed = 0;
  }

  tick(timestamp: number): AvatarPose {
    if (!this.lastTimestamp) {
      this.lastTimestamp = timestamp;
    }
    const dt = Math.min(0.05, (timestamp - this.lastTimestamp) / 1000);
    this.lastTimestamp = timestamp;

    const currentSpeed = this.speed();
    const beatDelta = dt * 2.0 * currentSpeed;
    this.beatTime += beatDelta;

    const formattedBeat = ((this.beatTime % 4) + 1).toFixed(1);
    if (formattedBeat !== this.beatDisplay()) {
      this.beatDisplay.set(formattedBeat);
    }

    const currentMode = this.mode();
    const steps = this.program();

    if (currentMode === 'program' && this.programPlaying() && steps.length > 0) {
      this.stepBeatElapsed += beatDelta;
      const idx = this.activeStepIndex();
      const currentStep = steps[idx];

      if (currentStep && this.stepBeatElapsed >= currentStep.beats) {
        this.stepBeatElapsed = 0;
        if (idx < steps.length - 1) {
          this.activeStepIndex.set(idx + 1);
        } else if (this.programLoop()) {
          this.activeStepIndex.set(0);
        } else {
          this.programPlaying.set(false);
          this.mode.set('preset');
          this.currentMove.set('Idle');
          this.activeStepIndex.set(-1);
        }
      }
    }

    const targetPose = this.getTargetPose();
    const smoothing =
      this.mode() === 'manual'
        ? 0.25
        : Math.min(1, dt * 11 * Math.max(0.8, currentSpeed));

    interpolatePose(this.currentPose, targetPose, smoothing);
    return this.currentPose;
  }

  private getTargetPose(): AvatarPose {
    const currentMode = this.mode();

    if (currentMode === 'manual') {
      return this.manualPose();
    }

    if (currentMode === 'program' && this.programPlaying()) {
      const steps = this.program();
      const step = steps[this.activeStepIndex()];
      if (!step) {
        return DANCE_MOVES['Idle'](this.beatTime);
      }
      if (step.type === 'custom') {
        const custom = this.customPoses()[step.name];
        if (custom) {
          return custom;
        }
      }
      const fn = DANCE_MOVES[step.name] || DANCE_MOVES['Idle'];
      return fn(this.stepBeatElapsed);
    }

    const fn = DANCE_MOVES[this.currentMove()] || DANCE_MOVES['Idle'];
    return fn(this.beatTime);
  }
}
