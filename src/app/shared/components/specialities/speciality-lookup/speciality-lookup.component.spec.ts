import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { SpecialityLookupComponent } from './speciality-lookup.component';

describe('SpecialityLookupComponent', () => {
  let component: SpecialityLookupComponent;
  let fixture: ComponentFixture<SpecialityLookupComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ SpecialityLookupComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(SpecialityLookupComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
