import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { CopayReportComponent } from './copay-report.component';

describe('CopayReportComponent', () => {
  let component: CopayReportComponent;
  let fixture: ComponentFixture<CopayReportComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ CopayReportComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(CopayReportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
