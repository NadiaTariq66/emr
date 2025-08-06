import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { AcceptedClaimsListingComponent } from './accepted-claims-listing.component';

describe('AcceptedClaimsListingComponent', () => {
  let component: AcceptedClaimsListingComponent;
  let fixture: ComponentFixture<AcceptedClaimsListingComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ AcceptedClaimsListingComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(AcceptedClaimsListingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
