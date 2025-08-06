import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { OnlinePaymentLogsComponent } from './online-payment-logs.component';

describe('OnlinePaymentLogsComponent', () => {
  let component: OnlinePaymentLogsComponent;
  let fixture: ComponentFixture<OnlinePaymentLogsComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ OnlinePaymentLogsComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(OnlinePaymentLogsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
