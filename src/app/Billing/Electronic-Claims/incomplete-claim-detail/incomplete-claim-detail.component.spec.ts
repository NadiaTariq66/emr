import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { IncompleteClaimDetailComponent } from './incomplete-claim-detail.component';

describe('IncompleteClaimDetailComponent', () => {
  let component: IncompleteClaimDetailComponent;
  let fixture: ComponentFixture<IncompleteClaimDetailComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ IncompleteClaimDetailComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(IncompleteClaimDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
