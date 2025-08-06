import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { HoldChargeRulesListingComponent } from './hold-charge-rules-listing.component';

describe('HoldChargeRulesListingComponent', () => {
  let component: HoldChargeRulesListingComponent;
  let fixture: ComponentFixture<HoldChargeRulesListingComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ HoldChargeRulesListingComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(HoldChargeRulesListingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
