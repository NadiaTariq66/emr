import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { RebillProfessionalClaimsComponent } from './rebill-professional-claims.component';

describe('RebillProfessionalClaimsComponent', () => {
  let component: RebillProfessionalClaimsComponent;
  let fixture: ComponentFixture<RebillProfessionalClaimsComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ RebillProfessionalClaimsComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(RebillProfessionalClaimsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
