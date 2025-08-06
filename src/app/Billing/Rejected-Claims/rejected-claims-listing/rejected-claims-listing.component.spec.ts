import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { RejectedClaimsListingComponent } from './rejected-claims-listing.component';

describe('RejectedClaimsListingComponent', () => {
  let component: RejectedClaimsListingComponent;
  let fixture: ComponentFixture<RejectedClaimsListingComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ RejectedClaimsListingComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(RejectedClaimsListingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
