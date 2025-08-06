import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { PlanHcfaSettingListingComponent } from './plan-hcfa-setting-listing.component';

describe('PlanHcfaSettingListingComponent', () => {
  let component: PlanHcfaSettingListingComponent;
  let fixture: ComponentFixture<PlanHcfaSettingListingComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ PlanHcfaSettingListingComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(PlanHcfaSettingListingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
