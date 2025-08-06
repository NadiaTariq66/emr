import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { NetCollectionByFinancialClassReportComponent } from './net-collection-by-financial-class-report.component';

describe('NetCollectionByFinancialClassReportComponent', () => {
  let component: NetCollectionByFinancialClassReportComponent;
  let fixture: ComponentFixture<NetCollectionByFinancialClassReportComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ NetCollectionByFinancialClassReportComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(NetCollectionByFinancialClassReportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
