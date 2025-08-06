import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { RejectedClaimDetailComponent } from './rejected-claim-detail.component';

describe('RejectedClaimDetailComponent', () => {
  let component: RejectedClaimDetailComponent;
  let fixture: ComponentFixture<RejectedClaimDetailComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ RejectedClaimDetailComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(RejectedClaimDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
