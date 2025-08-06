import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { EraListingComponent } from './era-listing.component';

describe('EraListingComponent', () => {
  let component: EraListingComponent;
  let fixture: ComponentFixture<EraListingComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ EraListingComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(EraListingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
