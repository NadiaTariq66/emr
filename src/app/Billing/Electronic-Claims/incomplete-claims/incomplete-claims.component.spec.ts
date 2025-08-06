import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { IncompleteClaimsComponent } from './incomplete-claims.component';

describe('IncompleteClaimsComponent', () => {
  let component: IncompleteClaimsComponent;
  let fixture: ComponentFixture<IncompleteClaimsComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ IncompleteClaimsComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(IncompleteClaimsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
