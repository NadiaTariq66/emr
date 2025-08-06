import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { PatientsInsurancesListingComponent } from './patients-insurances-listing.component';

describe('PatientsInsurancesListingComponent', () => {
  let component: PatientsInsurancesListingComponent;
  let fixture: ComponentFixture<PatientsInsurancesListingComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ PatientsInsurancesListingComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(PatientsInsurancesListingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
