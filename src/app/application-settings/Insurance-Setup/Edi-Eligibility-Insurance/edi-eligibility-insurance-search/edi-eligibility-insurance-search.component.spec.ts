import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { EdiEligibilityInsuranceSearchComponent } from './edi-eligibility-insurance-search.component';

describe('EdiEligibilityInsuranceSearchComponent', () => {
  let component: EdiEligibilityInsuranceSearchComponent;
  let fixture: ComponentFixture<EdiEligibilityInsuranceSearchComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ EdiEligibilityInsuranceSearchComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(EdiEligibilityInsuranceSearchComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
