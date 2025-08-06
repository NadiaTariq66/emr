import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { OverPaymentClaimsListingComponent } from './over-payment-claims-listing.component';

describe('OverPaymentClaimsListingComponent', () => {
  let component: OverPaymentClaimsListingComponent;
  let fixture: ComponentFixture<OverPaymentClaimsListingComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ OverPaymentClaimsListingComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(OverPaymentClaimsListingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
