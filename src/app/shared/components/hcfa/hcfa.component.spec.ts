import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { HcfaComponent } from './hcfa.component';

describe('HcfaComponent', () => {
  let component: HcfaComponent;
  let fixture: ComponentFixture<HcfaComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ HcfaComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(HcfaComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
