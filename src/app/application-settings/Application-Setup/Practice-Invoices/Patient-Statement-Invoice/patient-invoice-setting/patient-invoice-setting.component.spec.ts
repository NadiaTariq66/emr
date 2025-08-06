import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { PatientInvoiceSettingComponent } from './patient-invoice-setting.component';

describe('PatientInvoiceSettingComponent', () => {
  let component: PatientInvoiceSettingComponent;
  let fixture: ComponentFixture<PatientInvoiceSettingComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ PatientInvoiceSettingComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(PatientInvoiceSettingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
