import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { EdiSubmitInsuranceListingComponent } from './edi-submit-insurance-listing.component';

describe('EdiSubmitInsuranceListingComponent', () => {
  let component: EdiSubmitInsuranceListingComponent;
  let fixture: ComponentFixture<EdiSubmitInsuranceListingComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ EdiSubmitInsuranceListingComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(EdiSubmitInsuranceListingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
