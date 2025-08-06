import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { DenialInstitutionalClaimComponent } from './denial-institutional-claim.component';

describe('DenialInstitutionalClaimComponent', () => {
  let component: DenialInstitutionalClaimComponent;
  let fixture: ComponentFixture<DenialInstitutionalClaimComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ DenialInstitutionalClaimComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(DenialInstitutionalClaimComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
