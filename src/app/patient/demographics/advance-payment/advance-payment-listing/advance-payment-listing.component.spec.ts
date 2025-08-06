import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { AdvancePaymentListingComponent } from './advance-payment-listing.component';

describe('AdvancePaymentListingComponent', () => {
  let component: AdvancePaymentListingComponent;
  let fixture: ComponentFixture<AdvancePaymentListingComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ AdvancePaymentListingComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(AdvancePaymentListingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
