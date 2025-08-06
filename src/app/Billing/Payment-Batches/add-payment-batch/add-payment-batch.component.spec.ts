import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { AddPaymentBatchComponent } from './add-payment-batch.component';

describe('AddPaymentBatchComponent', () => {
  let component: AddPaymentBatchComponent;
  let fixture: ComponentFixture<AddPaymentBatchComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ AddPaymentBatchComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(AddPaymentBatchComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
