import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { AddOccurrenceCodeComponent } from './add-occurrence-code.component';

describe('AddOccurrenceCodeComponent', () => {
  let component: AddOccurrenceCodeComponent;
  let fixture: ComponentFixture<AddOccurrenceCodeComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ AddOccurrenceCodeComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(AddOccurrenceCodeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
