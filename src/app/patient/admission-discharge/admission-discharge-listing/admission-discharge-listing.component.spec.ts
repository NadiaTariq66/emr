import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { AdmissionDischargeListingComponent } from './admission-discharge-listing.component';

describe('AdmissionDischargeListingComponent', () => {
  let component: AdmissionDischargeListingComponent;
  let fixture: ComponentFixture<AdmissionDischargeListingComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ AdmissionDischargeListingComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(AdmissionDischargeListingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
