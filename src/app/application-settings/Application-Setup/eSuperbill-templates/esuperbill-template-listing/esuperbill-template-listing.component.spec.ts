import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { EsuperbillTemplateListingComponent } from './esuperbill-template-listing.component';

describe('EsuperbillTemplateListingComponent', () => {
  let component: EsuperbillTemplateListingComponent;
  let fixture: ComponentFixture<EsuperbillTemplateListingComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ EsuperbillTemplateListingComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(EsuperbillTemplateListingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
