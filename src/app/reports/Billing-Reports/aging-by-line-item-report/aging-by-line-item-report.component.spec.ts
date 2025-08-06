import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { AgingByLineItemReportComponent } from './aging-by-line-item-report.component';

describe('AgingByLineItemReportComponent', () => {
  let component: AgingByLineItemReportComponent;
  let fixture: ComponentFixture<AgingByLineItemReportComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ AgingByLineItemReportComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(AgingByLineItemReportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
