import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ProcedureLevelReportComponent } from './procedure-level-report.component';

describe('ProcedureLevelReportComponent', () => {
  let component: ProcedureLevelReportComponent;
  let fixture: ComponentFixture<ProcedureLevelReportComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ProcedureLevelReportComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ProcedureLevelReportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
