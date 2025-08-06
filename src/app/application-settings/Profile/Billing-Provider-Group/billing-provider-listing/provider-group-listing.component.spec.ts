import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ProviderGroupListingComponent } from './provider-group-listing.component';

describe('ProviderGroupListingComponent', () => {
  let component: ProviderGroupListingComponent;
  let fixture: ComponentFixture<ProviderGroupListingComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ProviderGroupListingComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ProviderGroupListingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
