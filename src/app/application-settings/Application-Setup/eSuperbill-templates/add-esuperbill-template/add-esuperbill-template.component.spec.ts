import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { AddEsuperbillTemplateComponent } from './add-esuperbill-template.component';

describe('AddEsuperbillTemplateComponent', () => {
  let component: AddEsuperbillTemplateComponent;
  let fixture: ComponentFixture<AddEsuperbillTemplateComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ AddEsuperbillTemplateComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(AddEsuperbillTemplateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
