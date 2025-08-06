import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { PatientDemographicsReportComponent } from './patient-demographics-report.component';

describe('PatientDemographicsReportComponent', () => {
  let component: PatientDemographicsReportComponent;
  let fixture: ComponentFixture<PatientDemographicsReportComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ PatientDemographicsReportComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(PatientDemographicsReportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
