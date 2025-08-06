import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { PinCodeVerificationComponent } from './pin-code-verification.component';

describe('PinCodeVerificationComponent', () => {
  let component: PinCodeVerificationComponent;
  let fixture: ComponentFixture<PinCodeVerificationComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ PinCodeVerificationComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(PinCodeVerificationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
