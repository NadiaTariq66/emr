import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ChargesVerificationReportComponent } from './charges-verification-report.component';

describe('ChargesVerificationReportComponent', () => {
  let component: ChargesVerificationReportComponent;
  let fixture: ComponentFixture<ChargesVerificationReportComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ChargesVerificationReportComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ChargesVerificationReportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
