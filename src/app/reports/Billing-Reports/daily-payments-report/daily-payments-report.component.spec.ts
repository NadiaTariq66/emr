import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { DailyPaymentsReportComponent } from './daily-payments-report.component';

describe('DailyPaymentsReportComponent', () => {
  let component: DailyPaymentsReportComponent;
  let fixture: ComponentFixture<DailyPaymentsReportComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ DailyPaymentsReportComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(DailyPaymentsReportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
