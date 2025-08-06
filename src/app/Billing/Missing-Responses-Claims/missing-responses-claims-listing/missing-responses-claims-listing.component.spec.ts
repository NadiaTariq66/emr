import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { MissingResponsesClaimsListingComponent } from './missing-responses-claims-listing.component';

describe('MissingResponsesClaimsListingComponent', () => {
  let component: MissingResponsesClaimsListingComponent;
  let fixture: ComponentFixture<MissingResponsesClaimsListingComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ MissingResponsesClaimsListingComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(MissingResponsesClaimsListingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
