import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { AddProviderPaymentComponent } from './add-provider-payment.component';

describe('AddProviderPaymentComponent', () => {
  let component: AddProviderPaymentComponent;
  let fixture: ComponentFixture<AddProviderPaymentComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ AddProviderPaymentComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(AddProviderPaymentComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
