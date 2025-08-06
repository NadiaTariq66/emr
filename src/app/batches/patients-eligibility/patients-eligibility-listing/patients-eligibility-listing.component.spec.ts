import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { PatientsEligibilityListingComponent } from './patients-eligibility-listing.component';

describe('PatientsEligibilityListingComponent', () => {
  let component: PatientsEligibilityListingComponent;
  let fixture: ComponentFixture<PatientsEligibilityListingComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ PatientsEligibilityListingComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(PatientsEligibilityListingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
