import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ReferringProviderListingComponent } from './referring-provider-listing.component';

describe('ReferringProviderListingComponent', () => {
  let component: ReferringProviderListingComponent;
  let fixture: ComponentFixture<ReferringProviderListingComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ReferringProviderListingComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ReferringProviderListingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
