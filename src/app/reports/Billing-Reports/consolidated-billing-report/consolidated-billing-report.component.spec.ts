import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ConsolidatedBillingReportComponent } from './consolidated-billing-report.component';

describe('ConsolidatedBillingReportComponent', () => {
  let component: ConsolidatedBillingReportComponent;
  let fixture: ComponentFixture<ConsolidatedBillingReportComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ConsolidatedBillingReportComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ConsolidatedBillingReportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
