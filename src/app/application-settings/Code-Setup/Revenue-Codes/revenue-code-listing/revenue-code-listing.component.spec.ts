import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { RevenueCodeListingComponent } from './revenue-code-listing.component';

describe('RevenueCodeListingComponent', () => {
  let component: RevenueCodeListingComponent;
  let fixture: ComponentFixture<RevenueCodeListingComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ RevenueCodeListingComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(RevenueCodeListingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
