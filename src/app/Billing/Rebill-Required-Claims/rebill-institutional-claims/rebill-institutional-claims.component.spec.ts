import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { RebillInstitutionalClaimsComponent } from './rebill-institutional-claims.component';

describe('RebillInstitutionalClaimsComponent', () => {
  let component: RebillInstitutionalClaimsComponent;
  let fixture: ComponentFixture<RebillInstitutionalClaimsComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ RebillInstitutionalClaimsComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(RebillInstitutionalClaimsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
