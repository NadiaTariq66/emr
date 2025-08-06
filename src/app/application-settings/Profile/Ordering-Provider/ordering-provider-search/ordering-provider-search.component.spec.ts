import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { OrderingProviderSearchComponent } from './ordering-provider-search.component';

describe('OrderingProviderSearchComponent', () => {
  let component: OrderingProviderSearchComponent;
  let fixture: ComponentFixture<OrderingProviderSearchComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ OrderingProviderSearchComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(OrderingProviderSearchComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
