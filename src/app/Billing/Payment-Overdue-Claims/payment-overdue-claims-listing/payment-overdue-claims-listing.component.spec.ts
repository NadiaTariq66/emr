import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { PaymentOverdueClaimsListingComponent } from './payment-overdue-claims-listing.component';

describe('PaymentOverdueClaimsListingComponent', () => {
  let component: PaymentOverdueClaimsListingComponent;
  let fixture: ComponentFixture<PaymentOverdueClaimsListingComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ PaymentOverdueClaimsListingComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(PaymentOverdueClaimsListingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
