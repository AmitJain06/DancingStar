import { AvatarPose } from '../models/avatar.models';

export type DanceMoveFn = (beatPhase: number) => AvatarPose;

export const PRESET_MOVE_NAMES = [
  'Idle',
  'Wave',
  'Moonwalk',
  'Robot',
  'Disco',
  'Jumping Jacks',
] as const;

export const DANCE_MOVES: Record<string, DanceMoveFn> = {
  Idle: (t) => {
    const s = Math.sin(t * Math.PI);
    return {
      hipX: 0,
      hipY: s * 4,
      torso: Math.sin(t * Math.PI * 0.5) * 2.5,
      head: Math.sin(t * Math.PI * 0.5 - 0.5) * 4,
      lShoulder: 18 + s * 4,
      lElbow: -14 - s * 4,
      rShoulder: -18 - s * 4,
      rElbow: 14 + s * 4,
      lHip: 6,
      lKnee: Math.max(0, s * 6),
      rHip: -6,
      rKnee: Math.min(0, -s * 6),
      expression: 'happy',
    };
  },
  Wave: (t) => {
    const w = Math.sin(t * Math.PI * 2);
    const b = Math.sin(t * Math.PI);
    return {
      hipX: Math.sin(t * Math.PI) * 6,
      hipY: Math.abs(b) * -6,
      torso: -6 + Math.sin(t * Math.PI) * 4,
      head: 8 + Math.sin(t * Math.PI) * 5,
      lShoulder: 22 + b * 6,
      lElbow: -18,
      rShoulder: -130 + w * 18,
      rElbow: -35 + w * 25,
      lHip: 8,
      lKnee: Math.max(0, b * 8),
      rHip: -8,
      rKnee: -Math.max(0, b * 8),
      expression: 'happy',
    };
  },
  Moonwalk: (t) => {
    const cycle = t * Math.PI;
    const step = Math.sin(cycle);
    const glide = Math.sin(t * Math.PI * 0.5) * 42;
    return {
      hipX: glide,
      hipY: -Math.abs(step) * 8 + 4,
      torso: 8,
      head: -10 + Math.sin(cycle) * 4,
      lShoulder: -step * 28 + 10,
      lElbow: -25,
      rShoulder: step * 28 - 10,
      rElbow: 25,
      lHip: step * 34,
      lKnee: step > 0 ? step * 48 : 8,
      rHip: -step * 34,
      rKnee: step < 0 ? step * 48 : -8,
      expression: 'cool',
    };
  },
  Robot: (t) => {
    const step = Math.floor(t * 2) % 4;
    const poses = [
      {
        torso: -4,
        head: 10,
        lShoulder: 85,
        lElbow: -85,
        rShoulder: -15,
        rElbow: 85,
        lHip: 10,
        lKnee: 0,
        rHip: -10,
        rKnee: 0,
      },
      {
        torso: 4,
        head: -10,
        lShoulder: 15,
        lElbow: -85,
        rShoulder: -85,
        rElbow: 85,
        lHip: 14,
        lKnee: 12,
        rHip: -10,
        rKnee: 0,
      },
      {
        torso: 0,
        head: 0,
        lShoulder: 95,
        lElbow: 0,
        rShoulder: -95,
        rElbow: 0,
        lHip: 6,
        lKnee: 0,
        rHip: -14,
        rKnee: -12,
      },
      {
        torso: -6,
        head: 14,
        lShoulder: 40,
        lElbow: -90,
        rShoulder: -40,
        rElbow: 90,
        lHip: 8,
        lKnee: 6,
        rHip: -8,
        rKnee: -6,
      },
    ];
    const p = poses[step];
    return {
      hipX: 0,
      hipY: step % 2 === 0 ? 0 : 6,
      ...p,
      expression: 'wow',
    };
  },
  Disco: (t) => {
    const s = Math.sin(t * Math.PI);
    const dir = s >= 0 ? 1 : -1;
    return {
      hipX: s * 16,
      hipY: Math.abs(s) * -10,
      torso: -s * 14,
      head: s * 12,
      lShoulder: dir > 0 ? 35 : -135,
      lElbow: dir > 0 ? -45 : -10,
      rShoulder: dir > 0 ? -135 : 35,
      rElbow: dir > 0 ? 10 : 45,
      lHip: 12 + s * 16,
      lKnee: Math.max(0, s * 22),
      rHip: -12 + s * 16,
      rKnee: Math.min(0, s * 22),
      expression: 'wink',
    };
  },
  'Jumping Jacks': (t) => {
    const j = (Math.sin(t * Math.PI * 2 - Math.PI / 2) + 1) / 2;
    return {
      hipX: 0,
      hipY: -j * 36,
      torso: 0,
      head: 0,
      lShoulder: 15 - j * 155,
      lElbow: -10,
      rShoulder: -15 + j * 155,
      rElbow: 10,
      lHip: 6 + j * 34,
      lKnee: 2,
      rHip: -6 - j * 34,
      rKnee: -2,
      expression: j > 0.6 ? 'wow' : 'happy',
    };
  },
};

const NUMERIC_POSE_KEYS = [
  'hipX',
  'hipY',
  'torso',
  'head',
  'lShoulder',
  'lElbow',
  'rShoulder',
  'rElbow',
  'lHip',
  'lKnee',
  'rHip',
  'rKnee',
] as const;

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function degToRad(deg: number): number {
  return (deg * Math.PI) / 180;
}

export function interpolatePose(current: AvatarPose, target: AvatarPose, factor: number): void {
  for (const key of NUMERIC_POSE_KEYS) {
    current[key] = lerp(current[key], target[key] ?? 0, factor);
  }
  current.expression = target.expression || 'happy';
}
