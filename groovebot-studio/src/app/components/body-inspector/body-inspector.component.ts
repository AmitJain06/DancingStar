import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  EXPRESSIONS,
  JOINT_META,
  JointKey,
} from '../../models/avatar.models';
import { DanceStudioService } from '../../services/dance-studio.service';

@Component({
  selector: 'app-body-inspector',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './body-inspector.component.html',
})
export class BodyInspectorComponent {
  protected readonly studio = inject(DanceStudioService);
  protected readonly jointMeta = JOINT_META;
  protected readonly expressions = EXPRESSIONS;

  protected readonly customPoseName = signal<string>('');
  protected readonly customPoseBeats = signal<number>(2);

  protected getJointValue(key: JointKey): number {
    return Math.round(this.studio.manualPose()[key]);
  }

  protected onJointInput(key: JointKey, event: Event): void {
    const val = Number((event.target as HTMLInputElement).value);
    this.studio.updateManualJoint(key, val);
  }

  protected onSaveCustomPose(): void {
    this.studio.saveCustomPose(this.customPoseName(), this.customPoseBeats());
    this.customPoseName.set('');
  }
}
