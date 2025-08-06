import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { VoidRefundPaymentPopupComponent } from './void-refund-payment-popup.component';

describe('VoidRefundPaymentPopupComponent', () => {
  let component: VoidRefundPaymentPopupComponent;
  let fixture: ComponentFixture<VoidRefundPaymentPopupComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ VoidRefundPaymentPopupComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(VoidRefundPaymentPopupComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
