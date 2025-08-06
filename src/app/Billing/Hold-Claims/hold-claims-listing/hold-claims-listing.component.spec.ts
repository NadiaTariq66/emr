import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { HoldClaimsListingComponent } from './hold-claims-listing.component';

describe('HoldClaimsListingComponent', () => {
  let component: HoldClaimsListingComponent;
  let fixture: ComponentFixture<HoldClaimsListingComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ HoldClaimsListingComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(HoldClaimsListingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
