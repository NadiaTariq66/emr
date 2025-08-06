import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { UiCustomizationComponent } from './ui-customization.component';

describe('UiCustomizationComponent', () => {
  let component: UiCustomizationComponent;
  let fixture: ComponentFixture<UiCustomizationComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ UiCustomizationComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(UiCustomizationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
