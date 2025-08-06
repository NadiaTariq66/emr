import { ChargeCaptureModule } from './charge-capture.module';

describe('ChargeCaptureModule', () => {
  let chargeCaptureModule: ChargeCaptureModule;

  beforeEach(() => {
    chargeCaptureModule = new ChargeCaptureModule();
  });

  it('should create an instance', () => {
    expect(chargeCaptureModule).toBeTruthy();
  });
});
