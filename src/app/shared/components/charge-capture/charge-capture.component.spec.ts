import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ChargeCaptureComponent } from './charge-capture.component';

describe('ChargeCaptureComponent', () => {
  let component: ChargeCaptureComponent;
  let fixture: ComponentFixture<ChargeCaptureComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ChargeCaptureComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ChargeCaptureComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
