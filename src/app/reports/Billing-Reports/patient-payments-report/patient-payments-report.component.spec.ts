import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { PatientPaymentsReportComponent } from './patient-payments-report.component';

describe('PatientPaymentsReportComponent', () => {
  let component: PatientPaymentsReportComponent;
  let fixture: ComponentFixture<PatientPaymentsReportComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ PatientPaymentsReportComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(PatientPaymentsReportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
