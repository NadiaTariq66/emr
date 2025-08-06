import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { BreakTheGlassComponent } from './break-the-glass.component';

describe('BreakTheGlassComponent', () => {
  let component: BreakTheGlassComponent;
  let fixture: ComponentFixture<BreakTheGlassComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ BreakTheGlassComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(BreakTheGlassComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
