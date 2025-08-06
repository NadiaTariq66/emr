import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { CleanClaimsComponent } from './clean-claims.component';

describe('CleanClaimsComponent', () => {
  let component: CleanClaimsComponent;
  let fixture: ComponentFixture<CleanClaimsComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ CleanClaimsComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(CleanClaimsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
