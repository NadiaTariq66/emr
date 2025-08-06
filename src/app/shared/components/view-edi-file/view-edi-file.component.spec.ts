import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ViewEdiFileComponent } from './view-edi-file.component';

describe('ViewEdiFileComponent', () => {
  let component: ViewEdiFileComponent;
  let fixture: ComponentFixture<ViewEdiFileComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ViewEdiFileComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ViewEdiFileComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
