import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ValueCodesListingComponent } from './value-codes-listing.component';

describe('ValueCodesListingComponent', () => {
  let component: ValueCodesListingComponent;
  let fixture: ComponentFixture<ValueCodesListingComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ValueCodesListingComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ValueCodesListingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
