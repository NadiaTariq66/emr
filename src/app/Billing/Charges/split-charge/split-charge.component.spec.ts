import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { SplitChargeComponent } from './split-charge.component';

describe('SplitChargeComponent', () => {
  let component: SplitChargeComponent;
  let fixture: ComponentFixture<SplitChargeComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ SplitChargeComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(SplitChargeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
