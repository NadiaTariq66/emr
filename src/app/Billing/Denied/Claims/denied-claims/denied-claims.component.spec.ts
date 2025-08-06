import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { DeniedClaimsComponent } from './denied-claims.component';

describe('DeniedClaimsComponent', () => {
  let component: DeniedClaimsComponent;
  let fixture: ComponentFixture<DeniedClaimsComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ DeniedClaimsComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(DeniedClaimsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
