import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { PatientPaymentProcedureComponent } from './patient-payment-procedure.component';

describe('PatientPaymentProcedureComponent', () => {
  let component: PatientPaymentProcedureComponent;
  let fixture: ComponentFixture<PatientPaymentProcedureComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ PatientPaymentProcedureComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(PatientPaymentProcedureComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
