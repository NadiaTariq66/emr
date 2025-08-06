import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { HcfaStatusAlertComponent } from './hcfa-status-alert.component';

describe('HcfaStatusAlertComponent', () => {
  let component: HcfaStatusAlertComponent;
  let fixture: ComponentFixture<HcfaStatusAlertComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ HcfaStatusAlertComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(HcfaStatusAlertComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
