import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ListOptionsListingComponent } from './list-options-listing.component';

describe('ListOptionsListingComponent', () => {
  let component: ListOptionsListingComponent;
  let fixture: ComponentFixture<ListOptionsListingComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ListOptionsListingComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ListOptionsListingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
