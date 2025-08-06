import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { OrderingProviderListingComponent } from './ordering-provider-listing.component';

describe('OrderingProviderListingComponent', () => {
  let component: OrderingProviderListingComponent;
  let fixture: ComponentFixture<OrderingProviderListingComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ OrderingProviderListingComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(OrderingProviderListingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
