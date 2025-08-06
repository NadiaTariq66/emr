import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { EdiEligibilityInsuranceAddComponent } from './edi-eligibility-insurance-add.component';

describe('EdiEligibilityInsuranceAddComponent', () => {
  let component: EdiEligibilityInsuranceAddComponent;
  let fixture: ComponentFixture<EdiEligibilityInsuranceAddComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ EdiEligibilityInsuranceAddComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(EdiEligibilityInsuranceAddComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
