import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { DeniedAssigneeToComponent } from './denied-assignee-to.component';

describe('DeniedAssigneeToComponent', () => {
  let component: DeniedAssigneeToComponent;
  let fixture: ComponentFixture<DeniedAssigneeToComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ DeniedAssigneeToComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(DeniedAssigneeToComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
