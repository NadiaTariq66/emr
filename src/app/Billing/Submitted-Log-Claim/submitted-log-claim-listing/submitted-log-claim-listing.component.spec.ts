import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { SubmittedLogClaimListingComponent } from './submitted-log-claim-listing.component';

describe('SubmittedLogClaimListingComponent', () => {
  let component: SubmittedLogClaimListingComponent;
  let fixture: ComponentFixture<SubmittedLogClaimListingComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ SubmittedLogClaimListingComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(SubmittedLogClaimListingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
