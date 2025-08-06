import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { FollowupReferralComponent } from './followup-referral.component';

describe('FollowupReferralComponent', () => {
  let component: FollowupReferralComponent;
  let fixture: ComponentFixture<FollowupReferralComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ FollowupReferralComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(FollowupReferralComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
