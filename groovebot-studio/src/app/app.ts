import { Component, inject } from '@angular/core';
import { BodyInspectorComponent } from './components/body-inspector/body-inspector.component';
import { DanceSequencerComponent } from './components/dance-sequencer/dance-sequencer.component';
import { StageCanvasComponent } from './components/stage-canvas/stage-canvas.component';
import { DanceStudioService } from './services/dance-studio.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    StageCanvasComponent,
    DanceSequencerComponent,
    BodyInspectorComponent,
  ],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  protected readonly studio = inject(DanceStudioService);
}
