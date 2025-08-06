import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { DosAgingReportComponent } from './dos-aging-report.component';

describe('DosAgingReportComponent', () => {
  let component: DosAgingReportComponent;
  let fixture: ComponentFixture<DosAgingReportComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ DosAgingReportComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(DosAgingReportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
