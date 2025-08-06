import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { DentalPlanListingComponent } from './dental-plan-listing.component';

describe('DentalPlanListingComponent', () => {
  let component: DentalPlanListingComponent;
  let fixture: ComponentFixture<DentalPlanListingComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ DentalPlanListingComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(DentalPlanListingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
