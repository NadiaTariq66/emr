import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { FeeScheduleListingComponent } from './fee-schedule-listing.component';

describe('FeeScheduleListingComponent', () => {
  let component: FeeScheduleListingComponent;
  let fixture: ComponentFixture<FeeScheduleListingComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ FeeScheduleListingComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(FeeScheduleListingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
