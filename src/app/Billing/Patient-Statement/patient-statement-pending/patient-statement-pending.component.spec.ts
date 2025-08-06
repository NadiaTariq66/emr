import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { PatientStatementPendingComponent } from './patient-statement-pending.component';

describe('PatientStatementPendingComponent', () => {
  let component: PatientStatementPendingComponent;
  let fixture: ComponentFixture<PatientStatementPendingComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ PatientStatementPendingComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(PatientStatementPendingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
