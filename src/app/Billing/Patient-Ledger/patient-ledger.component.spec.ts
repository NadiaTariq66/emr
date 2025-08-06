import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { PatientLedgerComponent } from './patient-ledger/patient-ledger.component';

describe('PatientLedgerComponent', () => {
  let component: PatientLedgerComponent;
  let fixture: ComponentFixture<PatientLedgerComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ PatientLedgerComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(PatientLedgerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
