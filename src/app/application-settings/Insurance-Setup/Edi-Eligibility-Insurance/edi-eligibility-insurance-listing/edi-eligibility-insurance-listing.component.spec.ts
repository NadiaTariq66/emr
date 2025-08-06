import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { EdiEligibilityInsuranceListingComponent } from './edi-eligibility-insurance-listing.component';

describe('EdiEligibilityInsuranceListingComponent', () => {
  let component: EdiEligibilityInsuranceListingComponent;
  let fixture: ComponentFixture<EdiEligibilityInsuranceListingComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ EdiEligibilityInsuranceListingComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(EdiEligibilityInsuranceListingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
