import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { PatientAdjustmentsReportComponent } from './patient-adjustments-report.component';

describe('PatientAdjustmentsReportComponent', () => {
  let component: PatientAdjustmentsReportComponent;
  let fixture: ComponentFixture<PatientAdjustmentsReportComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ PatientAdjustmentsReportComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(PatientAdjustmentsReportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
