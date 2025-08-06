import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { RebillClaimsComponent } from './rebill-claims.component';

describe('RebillClaimsComponent', () => {
  let component: RebillClaimsComponent;
  let fixture: ComponentFixture<RebillClaimsComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ RebillClaimsComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(RebillClaimsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
