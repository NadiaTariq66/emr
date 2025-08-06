import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { PatientStatementHistoryComponent } from './patient-statement-history.component';

describe('PatientStatementHistoryComponent', () => {
  let component: PatientStatementHistoryComponent;
  let fixture: ComponentFixture<PatientStatementHistoryComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ PatientStatementHistoryComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(PatientStatementHistoryComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
