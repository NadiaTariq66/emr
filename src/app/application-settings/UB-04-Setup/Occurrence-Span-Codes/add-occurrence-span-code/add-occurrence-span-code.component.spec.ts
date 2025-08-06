import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { AddOccurrenceSpanCodeComponent } from './add-occurrence-span-code.component';

describe('AddOccurrenceSpanCodeComponent', () => {
  let component: AddOccurrenceSpanCodeComponent;
  let fixture: ComponentFixture<AddOccurrenceSpanCodeComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ AddOccurrenceSpanCodeComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(AddOccurrenceSpanCodeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
