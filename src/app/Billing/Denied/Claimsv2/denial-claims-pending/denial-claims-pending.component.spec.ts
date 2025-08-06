import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { DenialClaimsPendingComponent } from './denial-claims-pending.component';

describe('DenialClaimsPendingComponent', () => {
  let component: DenialClaimsPendingComponent;
  let fixture: ComponentFixture<DenialClaimsPendingComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ DenialClaimsPendingComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(DenialClaimsPendingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
