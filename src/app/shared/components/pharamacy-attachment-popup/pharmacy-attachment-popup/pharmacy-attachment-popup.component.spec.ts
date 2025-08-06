import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { PharmacyAttachmentPopupComponent } from './pharmacy-attachment-popup.component';

describe('PharmacyAttachmentPopupComponent', () => {
  let component: PharmacyAttachmentPopupComponent;
  let fixture: ComponentFixture<PharmacyAttachmentPopupComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ PharmacyAttachmentPopupComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(PharmacyAttachmentPopupComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
