import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { MissingClaimsComponent } from './missing-claims.component';

describe('MissingClaimsComponent', () => {
  let component: MissingClaimsComponent;
  let fixture: ComponentFixture<MissingClaimsComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ MissingClaimsComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(MissingClaimsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
