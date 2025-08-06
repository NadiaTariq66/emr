import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { DefaultReportFiltersComponent } from './default-report-filters.component';

describe('DefaultReportFiltersComponent', () => {
  let component: DefaultReportFiltersComponent;
  let fixture: ComponentFixture<DefaultReportFiltersComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ DefaultReportFiltersComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(DefaultReportFiltersComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
