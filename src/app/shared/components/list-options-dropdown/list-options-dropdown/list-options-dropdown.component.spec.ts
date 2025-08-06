import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ListOptionsDropdownComponent } from './list-options-dropdown.component';

describe('ListOptionsDropdownComponent', () => {
  let component: ListOptionsDropdownComponent;
  let fixture: ComponentFixture<ListOptionsDropdownComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ListOptionsDropdownComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ListOptionsDropdownComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
