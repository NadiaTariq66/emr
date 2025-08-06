import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { PaymentBatchListingComponent } from './payment-batch-listing.component';

describe('PaymentBatchListingComponent', () => {
  let component: PaymentBatchListingComponent;
  let fixture: ComponentFixture<PaymentBatchListingComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ PaymentBatchListingComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(PaymentBatchListingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
