import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { AdvanceSearchTemplatesComponent } from './advance-search-templates.component';

describe('AdvanceSearchTemplatesComponent', () => {
  let component: AdvanceSearchTemplatesComponent;
  let fixture: ComponentFixture<AdvanceSearchTemplatesComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ AdvanceSearchTemplatesComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(AdvanceSearchTemplatesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
