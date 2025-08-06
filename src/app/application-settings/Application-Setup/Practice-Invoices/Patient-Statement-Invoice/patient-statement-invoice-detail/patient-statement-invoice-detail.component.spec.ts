import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { PatientStatementInvoiceDetailComponent } from './patient-statement-invoice-detail.component';

describe('PatientStatementInvoiceDetailComponent', () => {
  let component: PatientStatementInvoiceDetailComponent;
  let fixture: ComponentFixture<PatientStatementInvoiceDetailComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ PatientStatementInvoiceDetailComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(PatientStatementInvoiceDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
