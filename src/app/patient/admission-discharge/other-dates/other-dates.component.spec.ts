import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { OtherDatesComponent } from './other-dates.component';

describe('OtherDatesComponent', () => {
  let component: OtherDatesComponent;
  let fixture: ComponentFixture<OtherDatesComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ OtherDatesComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(OtherDatesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
