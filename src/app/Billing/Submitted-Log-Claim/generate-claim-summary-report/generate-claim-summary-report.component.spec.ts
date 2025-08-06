import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { GenerateClaimSummaryReportComponent } from './generate-claim-summary-report.component';

describe('GenerateClaimSummaryReportComponent', () => {
  let component: GenerateClaimSummaryReportComponent;
  let fixture: ComponentFixture<GenerateClaimSummaryReportComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ GenerateClaimSummaryReportComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(GenerateClaimSummaryReportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
