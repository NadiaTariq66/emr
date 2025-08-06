import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { FollowUpNotesComponent } from './follow-up-notes.component';

describe('FollowUpNotesComponent', () => {
  let component: FollowUpNotesComponent;
  let fixture: ComponentFixture<FollowUpNotesComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ FollowUpNotesComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(FollowUpNotesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
