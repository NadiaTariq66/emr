import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ConditionCodesListingComponent } from './condition-codes-listing.component';

describe('ConditionCodesListingComponent', () => {
  let component: ConditionCodesListingComponent;
  let fixture: ComponentFixture<ConditionCodesListingComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ConditionCodesListingComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ConditionCodesListingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
