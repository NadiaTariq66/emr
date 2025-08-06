import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { PlanAgingReportComponent } from './plan-aging-report.component';

describe('PlanAgingReportComponent', () => {
  let component: PlanAgingReportComponent;
  let fixture: ComponentFixture<PlanAgingReportComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ PlanAgingReportComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(PlanAgingReportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
