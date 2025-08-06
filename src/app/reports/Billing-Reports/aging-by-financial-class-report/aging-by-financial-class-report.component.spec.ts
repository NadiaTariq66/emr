import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { AgingByFinancialClassReportComponent } from './aging-by-financial-class-report.component';

describe('AgingByFinancialClassReportComponent', () => {
  let component: AgingByFinancialClassReportComponent;
  let fixture: ComponentFixture<AgingByFinancialClassReportComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ AgingByFinancialClassReportComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(AgingByFinancialClassReportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
