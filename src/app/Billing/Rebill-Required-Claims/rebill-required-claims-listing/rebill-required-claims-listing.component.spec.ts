import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { RebillRequiredClaimsListingComponent } from './rebill-required-claims-listing.component';

describe('RebillRequiredClaimsListingComponent', () => {
  let component: RebillRequiredClaimsListingComponent;
  let fixture: ComponentFixture<RebillRequiredClaimsListingComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ RebillRequiredClaimsListingComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(RebillRequiredClaimsListingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
