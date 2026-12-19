import { TestBed } from '@angular/core/testing';
import { DanceStudioService } from './dance-studio.service';

describe('DanceStudioService', () => {
  let service: DanceStudioService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(DanceStudioService);
  });

  it('should start in preset Idle mode', () => {
    expect(service.mode()).toBe('preset');
    expect(service.currentMove()).toBe('Idle');
    expect(service.statusInfo().label).toBe('Idle');
  });

  it('should switch preset moves and stop program playback', () => {
    service.toggleProgramPlay();
    expect(service.programPlaying()).toBe(true);

    service.selectPresetMove('Moonwalk');
    expect(service.mode()).toBe('preset');
    expect(service.currentMove()).toBe('Moonwalk');
    expect(service.programPlaying()).toBe(false);
  });

  it('should update manual joint and switch to manual mode', () => {
    service.updateManualJoint('head', 25);
    expect(service.mode()).toBe('manual');
    expect(service.manualPose().head).toBe(25);
    expect(service.statusInfo().label).toBe('Manual Pose');
  });

  it('should save custom pose and append it to the program', () => {
    const initialLen = service.program().length;
    service.updateManualJoint('lShoulder', -90);
    service.saveCustomPose('Dab', 3);

    expect(service.customPoses()['Dab']?.lShoulder).toBe(-90);
    expect(service.program().length).toBe(initialLen + 1);
    const added = service.program()[service.program().length - 1];
    expect(added.name).toBe('Dab');
    expect(added.beats).toBe(3);
    expect(added.type).toBe('custom');
  });

  it('should reorder and remove program steps', () => {
    const first = service.program()[0];
    const second = service.program()[1];

    service.moveProgramStep(0, 1);
    expect(service.program()[0].id).toBe(second.id);
    expect(service.program()[1].id).toBe(first.id);

    const lenBefore = service.program().length;
    service.removeProgramStep(0);
    expect(service.program().length).toBe(lenBefore - 1);
  });
});
