import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { CcmPaymentsReportComponent } from './ccm-payments-report.component';

describe('CcmPaymentsReportComponent', () => {
  let component: CcmPaymentsReportComponent;
  let fixture: ComponentFixture<CcmPaymentsReportComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ CcmPaymentsReportComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(CcmPaymentsReportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
