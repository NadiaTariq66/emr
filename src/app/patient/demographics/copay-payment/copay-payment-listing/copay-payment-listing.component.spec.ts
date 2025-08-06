import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { CopayPaymentListingComponent } from './copay-payment-listing.component';

describe('CopayPaymentListingComponent', () => {
  let component: CopayPaymentListingComponent;
  let fixture: ComponentFixture<CopayPaymentListingComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ CopayPaymentListingComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(CopayPaymentListingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
