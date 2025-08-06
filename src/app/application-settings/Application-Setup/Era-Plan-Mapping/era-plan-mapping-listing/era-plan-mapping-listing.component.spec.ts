import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { EraPlanMappingListingComponent } from './era-plan-mapping-listing.component';

describe('EraPlanMappingListingComponent', () => {
  let component: EraPlanMappingListingComponent;
  let fixture: ComponentFixture<EraPlanMappingListingComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ EraPlanMappingListingComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(EraPlanMappingListingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
