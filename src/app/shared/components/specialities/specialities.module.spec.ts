import { SpecialitiesModule } from './specialities.module';

describe('SpecialitiesModule', () => {
  let specialitiesModule: SpecialitiesModule;

  beforeEach(() => {
    specialitiesModule = new SpecialitiesModule();
  });

  it('should create an instance', () => {
    expect(specialitiesModule).toBeTruthy();
  });
});
