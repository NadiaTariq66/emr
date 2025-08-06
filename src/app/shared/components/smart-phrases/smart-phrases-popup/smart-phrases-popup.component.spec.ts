import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { SmartPhrasesPopupComponent } from './smart-phrases-popup.component';

describe('SmartPhrasesPopupComponent', () => {
  let component: SmartPhrasesPopupComponent;
  let fixture: ComponentFixture<SmartPhrasesPopupComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ SmartPhrasesPopupComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(SmartPhrasesPopupComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
