import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DanceStudioService } from '../../services/dance-studio.service';

@Component({
  selector: 'app-dance-sequencer',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './dance-sequencer.component.html',
})
export class DanceSequencerComponent {
  protected readonly studio = inject(DanceStudioService);

  protected readonly selectedMove = signal<string>('Wave');
  protected readonly stepBeats = signal<number>(4);

  protected onAddStep(): void {
    this.studio.addProgramStep(this.selectedMove(), this.stepBeats());
  }

  protected onLoopChange(event: Event): void {
    const checked = (event.target as HTMLInputElement).checked;
    this.studio.setProgramLoop(checked);
  }
}
