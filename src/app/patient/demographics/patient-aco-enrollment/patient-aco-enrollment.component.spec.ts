import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { PatientAcoEnrollmentComponent } from './patient-aco-enrollment.component';

describe('PatientAcoEnrollmentComponent', () => {
  let component: PatientAcoEnrollmentComponent;
  let fixture: ComponentFixture<PatientAcoEnrollmentComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ PatientAcoEnrollmentComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(PatientAcoEnrollmentComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
