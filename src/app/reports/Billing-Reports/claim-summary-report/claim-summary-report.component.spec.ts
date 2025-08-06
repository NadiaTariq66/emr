import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ClaimSummaryReportComponent } from './claim-summary-report.component';

describe('ClaimSummaryReportComponent', () => {
  let component: ClaimSummaryReportComponent;
  let fixture: ComponentFixture<ClaimSummaryReportComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ClaimSummaryReportComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ClaimSummaryReportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
