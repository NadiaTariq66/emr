import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ClearingHouseReportDetailComponent } from './clearing-house-report-detail.component';

describe('ClearingHouseReportDetailComponent', () => {
  let component: ClearingHouseReportDetailComponent;
  let fixture: ComponentFixture<ClearingHouseReportDetailComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ClearingHouseReportDetailComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ClearingHouseReportDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
