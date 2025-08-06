import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ArAnalysisReportComponent } from './ar-analysis-report.component';

describe('ArAnalysisReportComponent', () => {
  let component: ArAnalysisReportComponent;
  let fixture: ComponentFixture<ArAnalysisReportComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ArAnalysisReportComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ArAnalysisReportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
