import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { OnlinePaymentByPatientComponent } from './online-payment-by-patient.component';

describe('OnlinePaymentByPatientComponent', () => {
  let component: OnlinePaymentByPatientComponent;
  let fixture: ComponentFixture<OnlinePaymentByPatientComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ OnlinePaymentByPatientComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(OnlinePaymentByPatientComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
