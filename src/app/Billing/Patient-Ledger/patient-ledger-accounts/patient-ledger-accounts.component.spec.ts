import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { PatientLedgerAccountsComponent } from './patient-ledger-accounts.component';

describe('PatientLedgerAccountsComponent', () => {
  let component: PatientLedgerAccountsComponent;
  let fixture: ComponentFixture<PatientLedgerAccountsComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ PatientLedgerAccountsComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(PatientLedgerAccountsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
