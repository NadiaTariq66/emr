import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ViewFeeScheduleListingComponent } from './view-fee-schedule-listing.component';

describe('ViewFeeScheduleListingComponent', () => {
  let component: ViewFeeScheduleListingComponent;
  let fixture: ComponentFixture<ViewFeeScheduleListingComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ViewFeeScheduleListingComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ViewFeeScheduleListingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
