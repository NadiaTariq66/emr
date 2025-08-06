import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { PatientStatementListingComponent } from './patient-statement-listing.component';

describe('PatientStatementListingComponent', () => {
  let component: PatientStatementListingComponent;
  let fixture: ComponentFixture<PatientStatementListingComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ PatientStatementListingComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(PatientStatementListingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
