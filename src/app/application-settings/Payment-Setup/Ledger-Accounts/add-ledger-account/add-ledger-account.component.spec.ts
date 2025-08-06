import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { AddLedgerAccountComponent } from './add-ledger-account.component';

describe('AddLedgerAccountComponent', () => {
  let component: AddLedgerAccountComponent;
  let fixture: ComponentFixture<AddLedgerAccountComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ AddLedgerAccountComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(AddLedgerAccountComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
