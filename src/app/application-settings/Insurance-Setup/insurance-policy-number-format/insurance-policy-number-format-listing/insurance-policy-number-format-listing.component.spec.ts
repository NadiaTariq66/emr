import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { InsurancePolicyNumberFormatListingComponent } from './insurance-policy-number-format-listing.component';

describe('InsurancePolicyNumberFormatListingComponent', () => {
  let component: InsurancePolicyNumberFormatListingComponent;
  let fixture: ComponentFixture<InsurancePolicyNumberFormatListingComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ InsurancePolicyNumberFormatListingComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(InsurancePolicyNumberFormatListingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
