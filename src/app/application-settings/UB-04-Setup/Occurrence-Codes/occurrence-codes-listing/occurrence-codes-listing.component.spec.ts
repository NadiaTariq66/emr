import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { OccurrenceCodesListingComponent } from './occurrence-codes-listing.component';

describe('OccurrenceCodesListingComponent', () => {
  let component: OccurrenceCodesListingComponent;
  let fixture: ComponentFixture<OccurrenceCodesListingComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ OccurrenceCodesListingComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(OccurrenceCodesListingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
