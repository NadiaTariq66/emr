import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { CcmClaimsComponent } from './ccm-claims.component';

describe('CcmClaimsComponent', () => {
  let component: CcmClaimsComponent;
  let fixture: ComponentFixture<CcmClaimsComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ CcmClaimsComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(CcmClaimsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
