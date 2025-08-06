import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { MissingInstitutionalClaimsComponent } from './missing-institutional-claims.component';

describe('MissingInstitutionalClaimsComponent', () => {
  let component: MissingInstitutionalClaimsComponent;
  let fixture: ComponentFixture<MissingInstitutionalClaimsComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ MissingInstitutionalClaimsComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(MissingInstitutionalClaimsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
