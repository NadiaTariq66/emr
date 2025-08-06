import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { AddPatientPaymentComponent } from './add-patient-payment.component';

describe('AddPatientPaymentComponent', () => {
  let component: AddPatientPaymentComponent;
  let fixture: ComponentFixture<AddPatientPaymentComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ AddPatientPaymentComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(AddPatientPaymentComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
