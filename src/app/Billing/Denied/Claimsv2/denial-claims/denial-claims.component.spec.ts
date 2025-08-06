import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { DenialClaimsComponent } from './denial-claims.component';

describe('DenialClaimsComponent', () => {
  let component: DenialClaimsComponent;
  let fixture: ComponentFixture<DenialClaimsComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ DenialClaimsComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(DenialClaimsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
