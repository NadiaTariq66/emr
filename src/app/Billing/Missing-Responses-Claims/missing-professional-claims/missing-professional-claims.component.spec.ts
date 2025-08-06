import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { MissingProfessionalClaimsComponent } from './missing-professional-claims.component';

describe('MissingProfessionalClaimsComponent', () => {
  let component: MissingProfessionalClaimsComponent;
  let fixture: ComponentFixture<MissingProfessionalClaimsComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ MissingProfessionalClaimsComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(MissingProfessionalClaimsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
