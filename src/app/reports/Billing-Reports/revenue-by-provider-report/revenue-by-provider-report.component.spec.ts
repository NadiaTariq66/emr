import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { RevenueByProviderReportComponent } from './revenue-by-provider-report.component';

describe('RevenueByProviderReportComponent', () => {
  let component: RevenueByProviderReportComponent;
  let fixture: ComponentFixture<RevenueByProviderReportComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ RevenueByProviderReportComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(RevenueByProviderReportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
