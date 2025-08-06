import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { DenialClaimsListingComponent } from './denial-claims-listing.component';

describe('DenialClaimsListingComponent', () => {
  let component: DenialClaimsListingComponent;
  let fixture: ComponentFixture<DenialClaimsListingComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ DenialClaimsListingComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(DenialClaimsListingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
