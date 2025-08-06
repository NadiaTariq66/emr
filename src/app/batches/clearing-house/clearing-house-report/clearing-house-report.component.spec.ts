import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ClearingHouseReportComponent } from './clearing-house-report.component';

describe('ClearingHouseReportComponent', () => {
  let component: ClearingHouseReportComponent;
  let fixture: ComponentFixture<ClearingHouseReportComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ClearingHouseReportComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ClearingHouseReportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
