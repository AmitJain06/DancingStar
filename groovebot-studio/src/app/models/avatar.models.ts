export type Expression = 'happy' | 'wink' | 'wow' | 'cool';

export type JointKey =
  | 'head'
  | 'torso'
  | 'lShoulder'
  | 'lElbow'
  | 'rShoulder'
  | 'rElbow'
  | 'lHip'
  | 'lKnee'
  | 'rHip'
  | 'rKnee';

export interface AvatarPose {
  hipX: number;
  hipY: number;
  torso: number;
  head: number;
  lShoulder: number;
  lElbow: number;
  rShoulder: number;
  rElbow: number;
  lHip: number;
  lKnee: number;
  rHip: number;
  rKnee: number;
  expression: Expression;
}

export interface JointMeta {
  key: JointKey;
  label: string;
  min: number;
  max: number;
}

export interface DanceStep {
  id: number;
  name: string;
  beats: number;
  type: 'preset' | 'custom';
}

export type StudioMode = 'preset' | 'program' | 'manual';

export const JOINT_META: JointMeta[] = [
  { key: 'head', label: 'Head Tilt', min: -35, max: 35 },
  { key: 'torso', label: 'Torso Lean', min: -35, max: 35 },
  { key: 'lShoulder', label: 'Left Shoulder', min: -165, max: 90 },
  { key: 'lElbow', label: 'Left Elbow', min: -140, max: 20 },
  { key: 'rShoulder', label: 'Right Shoulder', min: -90, max: 165 },
  { key: 'rElbow', label: 'Right Elbow', min: -20, max: 140 },
  { key: 'lHip', label: 'Left Hip', min: -85, max: 85 },
  { key: 'lKnee', label: 'Left Knee', min: 0, max: 120 },
  { key: 'rHip', label: 'Right Hip', min: -85, max: 85 },
  { key: 'rKnee', label: 'Right Knee', min: -120, max: 0 },
];

export const EXPRESSIONS: { id: Expression; label: string }[] = [
  { id: 'happy', label: 'Happy' },
  { id: 'wink', label: 'Wink' },
  { id: 'wow', label: 'Wow' },
  { id: 'cool', label: 'Cool' },
];

export function createNeutralPose(): AvatarPose {
  return {
    hipX: 0,
    hipY: 0,
    torso: 0,
    head: 0,
    lShoulder: 18,
    lElbow: -12,
    rShoulder: -18,
    rElbow: 12,
    lHip: 6,
    lKnee: 4,
    rHip: -6,
    rKnee: -4,
    expression: 'happy',
  };
}
