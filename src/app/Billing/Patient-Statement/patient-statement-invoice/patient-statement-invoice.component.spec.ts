import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { PatientStatementInvoiceComponent } from './patient-statement-invoice.component';

describe('PatientStatementInvoiceComponent', () => {
  let component: PatientStatementInvoiceComponent;
  let fixture: ComponentFixture<PatientStatementInvoiceComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ PatientStatementInvoiceComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(PatientStatementInvoiceComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
