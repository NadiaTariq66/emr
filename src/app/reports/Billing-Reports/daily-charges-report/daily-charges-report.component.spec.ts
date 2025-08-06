import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { DailyChargesReportComponent } from './daily-charges-report.component';

describe('DailyChargesReportComponent', () => {
  let component: DailyChargesReportComponent;
  let fixture: ComponentFixture<DailyChargesReportComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ DailyChargesReportComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(DailyChargesReportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
