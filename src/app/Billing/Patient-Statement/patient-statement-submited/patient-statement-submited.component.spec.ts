import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { PatientStatementSubmitedComponent } from './patient-statement-submited.component';

describe('PatientStatementSubmitedComponent', () => {
  let component: PatientStatementSubmitedComponent;
  let fixture: ComponentFixture<PatientStatementSubmitedComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ PatientStatementSubmitedComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(PatientStatementSubmitedComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
