import { TestBed, async, inject } from '@angular/core/testing';

import { DentalGuard } from './dental.guard';

describe('DentalGuard', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [DentalGuard]
    });
  });

  it('should ...', inject([DentalGuard], (guard: DentalGuard) => {
    expect(guard).toBeTruthy();
  }));
});
