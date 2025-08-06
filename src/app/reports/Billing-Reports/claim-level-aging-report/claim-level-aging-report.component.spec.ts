import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ClaimLevelAgingReportComponent } from './claim-level-aging-report.component';

describe('ClaimLevelAgingReportComponent', () => {
  let component: ClaimLevelAgingReportComponent;
  let fixture: ComponentFixture<ClaimLevelAgingReportComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ClaimLevelAgingReportComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ClaimLevelAgingReportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
