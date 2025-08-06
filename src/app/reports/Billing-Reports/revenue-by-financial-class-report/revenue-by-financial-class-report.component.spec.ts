import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { RevenueByFinancialClassReportComponent } from './revenue-by-financial-class-report.component';

describe('RevenueByFinancialClassReportComponent', () => {
  let component: RevenueByFinancialClassReportComponent;
  let fixture: ComponentFixture<RevenueByFinancialClassReportComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ RevenueByFinancialClassReportComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(RevenueByFinancialClassReportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
