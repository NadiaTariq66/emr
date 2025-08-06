import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { DenialProfessionalClaimsComponent } from './denial-professional-claims.component';

describe('DenialProfessionalClaimsComponent', () => {
  let component: DenialProfessionalClaimsComponent;
  let fixture: ComponentFixture<DenialProfessionalClaimsComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ DenialProfessionalClaimsComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(DenialProfessionalClaimsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
