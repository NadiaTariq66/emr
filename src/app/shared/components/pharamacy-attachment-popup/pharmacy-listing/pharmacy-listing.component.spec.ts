import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { PharmacyListingComponent } from './pharmacy-listing.component';

describe('PharmacyListingComponent', () => {
  let component: PharmacyListingComponent;
  let fixture: ComponentFixture<PharmacyListingComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ PharmacyListingComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(PharmacyListingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
