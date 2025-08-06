import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { X12SetupListingComponent } from './x12-setup-listing.component';

describe('X12SetupListingComponent', () => {
  let component: X12SetupListingComponent;
  let fixture: ComponentFixture<X12SetupListingComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ X12SetupListingComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(X12SetupListingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
