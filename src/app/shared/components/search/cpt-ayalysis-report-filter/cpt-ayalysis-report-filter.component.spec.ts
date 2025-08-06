import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { CptAyalysisReportFilterComponent } from './cpt-ayalysis-report-filter.component';

describe('CptAyalysisReportFilterComponent', () => {
  let component: CptAyalysisReportFilterComponent;
  let fixture: ComponentFixture<CptAyalysisReportFilterComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ CptAyalysisReportFilterComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(CptAyalysisReportFilterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
