import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { SubmittedLogClaimDetailComponent } from './submitted-log-claim-detail.component';

describe('SubmittedLogClaimDetailComponent', () => {
  let component: SubmittedLogClaimDetailComponent;
  let fixture: ComponentFixture<SubmittedLogClaimDetailComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ SubmittedLogClaimDetailComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(SubmittedLogClaimDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
