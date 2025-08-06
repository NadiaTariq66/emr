import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { OccurrenceSpanCodesListingComponent } from './occurrence-span-codes-listing.component';

describe('OccurrenceSpanCodesListingComponent', () => {
  let component: OccurrenceSpanCodesListingComponent;
  let fixture: ComponentFixture<OccurrenceSpanCodesListingComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ OccurrenceSpanCodesListingComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(OccurrenceSpanCodesListingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
