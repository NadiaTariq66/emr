import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { TotalAdjustmentReportComponent } from './total-adjustment-report.component';

describe('TotalAdjustmentReportComponent', () => {
  let component: TotalAdjustmentReportComponent;
  let fixture: ComponentFixture<TotalAdjustmentReportComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ TotalAdjustmentReportComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(TotalAdjustmentReportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
