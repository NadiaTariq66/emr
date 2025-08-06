import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ChargesCountByFinancialClassReportComponent } from './charges-count-by-financial-class-report.component';

describe('ChargesCountByFinancialClassReportComponent', () => {
  let component: ChargesCountByFinancialClassReportComponent;
  let fixture: ComponentFixture<ChargesCountByFinancialClassReportComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ChargesCountByFinancialClassReportComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ChargesCountByFinancialClassReportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
