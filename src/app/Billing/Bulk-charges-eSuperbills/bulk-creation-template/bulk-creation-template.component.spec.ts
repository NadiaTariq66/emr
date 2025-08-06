import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { BulkCreationTemplateComponent } from './bulk-creation-template.component';

describe('BulkCreationTemplateComponent', () => {
  let component: BulkCreationTemplateComponent;
  let fixture: ComponentFixture<BulkCreationTemplateComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ BulkCreationTemplateComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(BulkCreationTemplateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
