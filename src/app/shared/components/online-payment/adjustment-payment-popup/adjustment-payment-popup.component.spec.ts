import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { AdjustmentPaymentPopupComponent } from './adjustment-payment-popup.component';

describe('AdjustmentPaymentPopupComponent', () => {
  let component: AdjustmentPaymentPopupComponent;
  let fixture: ComponentFixture<AdjustmentPaymentPopupComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ AdjustmentPaymentPopupComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(AdjustmentPaymentPopupComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
