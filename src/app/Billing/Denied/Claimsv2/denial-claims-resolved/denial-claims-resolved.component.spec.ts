import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { DenialClaimsResolvedComponent } from './denial-claims-resolved.component';

describe('DenialClaimsResolvedComponent', () => {
  let component: DenialClaimsResolvedComponent;
  let fixture: ComponentFixture<DenialClaimsResolvedComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ DenialClaimsResolvedComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(DenialClaimsResolvedComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
