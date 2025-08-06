import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { AdjustmentCodeListingComponent } from './adjustment-code-listing.component';

describe('AdjustmentCodeListingComponent', () => {
  let component: AdjustmentCodeListingComponent;
  let fixture: ComponentFixture<AdjustmentCodeListingComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ AdjustmentCodeListingComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(AdjustmentCodeListingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
