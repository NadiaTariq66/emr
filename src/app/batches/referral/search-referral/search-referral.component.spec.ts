import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { SearchReferralComponent } from './search-referral.component';

describe('SearchReferralComponent', () => {
  let component: SearchReferralComponent;
  let fixture: ComponentFixture<SearchReferralComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ SearchReferralComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(SearchReferralComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
