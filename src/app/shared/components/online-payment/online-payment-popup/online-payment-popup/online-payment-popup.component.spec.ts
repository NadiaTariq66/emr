import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { OnlinePaymentPopupComponent } from './online-payment-popup.component';

describe('OnlinePaymentPopupComponent', () => {
  let component: OnlinePaymentPopupComponent;
  let fixture: ComponentFixture<OnlinePaymentPopupComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ OnlinePaymentPopupComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(OnlinePaymentPopupComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
