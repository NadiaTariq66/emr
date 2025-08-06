import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { LedgerAccountListingComponent } from './ledger-account-listing.component';

describe('LedgerAccountListingComponent', () => {
  let component: LedgerAccountListingComponent;
  let fixture: ComponentFixture<LedgerAccountListingComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ LedgerAccountListingComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(LedgerAccountListingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
