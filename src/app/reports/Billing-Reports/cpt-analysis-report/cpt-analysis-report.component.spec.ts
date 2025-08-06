import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { CptAnalysisReportComponent } from './cpt-analysis-report.component';

describe('CptAnalysisReportComponent', () => {
  let component: CptAnalysisReportComponent;
  let fixture: ComponentFixture<CptAnalysisReportComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ CptAnalysisReportComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(CptAnalysisReportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
