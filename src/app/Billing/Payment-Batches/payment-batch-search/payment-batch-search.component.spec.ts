import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { PaymentBatchSearchComponent } from './payment-batch-search.component';

describe('PaymentBatchSearchComponent', () => {
  let component: PaymentBatchSearchComponent;
  let fixture: ComponentFixture<PaymentBatchSearchComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ PaymentBatchSearchComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(PaymentBatchSearchComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
