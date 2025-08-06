import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { StatementInvoicePopupComponent } from './statement-invoice-popup.component';

describe('StatementInvoicePopupComponent', () => {
  let component: StatementInvoicePopupComponent;
  let fixture: ComponentFixture<StatementInvoicePopupComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ StatementInvoicePopupComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(StatementInvoicePopupComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
