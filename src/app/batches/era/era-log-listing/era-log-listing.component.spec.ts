import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { EraLogListingComponent } from './era-log-listing.component';

describe('EraLogListingComponent', () => {
  let component: EraLogListingComponent;
  let fixture: ComponentFixture<EraLogListingComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ EraLogListingComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(EraLogListingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
