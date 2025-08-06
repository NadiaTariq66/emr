import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { PatientStatementInvoiceListingComponent } from './patient-statement-invoice-listing.component';

describe('PatientStatementInvoiceListingComponent', () => {
  let component: PatientStatementInvoiceListingComponent;
  let fixture: ComponentFixture<PatientStatementInvoiceListingComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ PatientStatementInvoiceListingComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(PatientStatementInvoiceListingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
