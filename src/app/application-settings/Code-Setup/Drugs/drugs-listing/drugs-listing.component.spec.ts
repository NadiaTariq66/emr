import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { DrugsListingComponent } from './drugs-listing.component';

describe('DrugsListingComponent', () => {
  let component: DrugsListingComponent;
  let fixture: ComponentFixture<DrugsListingComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ DrugsListingComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(DrugsListingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
