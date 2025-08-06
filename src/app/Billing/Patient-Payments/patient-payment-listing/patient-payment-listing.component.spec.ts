import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { PatientPaymentListingComponent } from './patient-payment-listing.component';

describe('PatientPaymentListingComponent', () => {
  let component: PatientPaymentListingComponent;
  let fixture: ComponentFixture<PatientPaymentListingComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ PatientPaymentListingComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(PatientPaymentListingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
