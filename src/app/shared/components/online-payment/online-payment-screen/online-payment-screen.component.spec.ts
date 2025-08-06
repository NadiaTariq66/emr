import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { OnlinePaymentScreenComponent } from './online-payment-screen.component';

describe('OnlinePaymentScreenComponent', () => {
  let component: OnlinePaymentScreenComponent;
  let fixture: ComponentFixture<OnlinePaymentScreenComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ OnlinePaymentScreenComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(OnlinePaymentScreenComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
