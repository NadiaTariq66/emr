import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ProviderPaymentListingComponent } from './provider-payment-listing.component';

describe('ProviderPaymentListingComponent', () => {
  let component: ProviderPaymentListingComponent;
  let fixture: ComponentFixture<ProviderPaymentListingComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ProviderPaymentListingComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ProviderPaymentListingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
