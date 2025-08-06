import { ReferringProviderModule } from './referring-provider.module';

describe('ReferringProviderModule', () => {
  let referringProviderModule: ReferringProviderModule;

  beforeEach(() => {
    referringProviderModule = new ReferringProviderModule();
  });

  it('should create an instance', () => {
    expect(referringProviderModule).toBeTruthy();
  });
});
