import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { PracticeSummaryReportComponent } from './practice-summary-report.component';

describe('PracticeSummaryReportComponent', () => {
  let component: PracticeSummaryReportComponent;
  let fixture: ComponentFixture<PracticeSummaryReportComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ PracticeSummaryReportComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(PracticeSummaryReportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
