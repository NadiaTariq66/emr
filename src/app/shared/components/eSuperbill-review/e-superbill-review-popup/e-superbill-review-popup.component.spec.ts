import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ESuperbillReviewPopupComponent } from './e-superbill-review-popup.component';

describe('ESuperbillReviewPopupComponent', () => {
  let component: ESuperbillReviewPopupComponent;
  let fixture: ComponentFixture<ESuperbillReviewPopupComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ESuperbillReviewPopupComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ESuperbillReviewPopupComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
