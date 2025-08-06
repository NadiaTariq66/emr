import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ESuperBillListingComponent } from './esuper-bill-listing.component';

describe('ESuperBillListingComponent', () => {
  let component: ESuperBillListingComponent;
  let fixture: ComponentFixture<ESuperBillListingComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ESuperBillListingComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ESuperBillListingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
