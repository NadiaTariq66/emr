import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { FparFinancialReportComponent } from './fpar-financial-report.component';

describe('FparFinancialReportComponent', () => {
  let component: FparFinancialReportComponent;
  let fixture: ComponentFixture<FparFinancialReportComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ FparFinancialReportComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(FparFinancialReportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
