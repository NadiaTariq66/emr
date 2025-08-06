import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { UnchargedAppointmentListingComponent } from './uncharged-appointment-listing.component';

describe('UnchargedAppointmentListingComponent', () => {
  let component: UnchargedAppointmentListingComponent;
  let fixture: ComponentFixture<UnchargedAppointmentListingComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ UnchargedAppointmentListingComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(UnchargedAppointmentListingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
