import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { CopayAndAdvanceInvoicePopupComponent } from './copay-and-advance-invoice-popup.component';

describe('CopayAndAdvanceInvoicePopupComponent', () => {
  let component: CopayAndAdvanceInvoicePopupComponent;
  let fixture: ComponentFixture<CopayAndAdvanceInvoicePopupComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ CopayAndAdvanceInvoicePopupComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(CopayAndAdvanceInvoicePopupComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
