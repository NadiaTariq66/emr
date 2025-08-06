import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { PatientActiveAdmissionReportComponent } from './patient-active-admission-report.component';

describe('PatientActiveAdmissionReportComponent', () => {
  let component: PatientActiveAdmissionReportComponent;
  let fixture: ComponentFixture<PatientActiveAdmissionReportComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ PatientActiveAdmissionReportComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(PatientActiveAdmissionReportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
