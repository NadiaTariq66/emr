import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ProfessionalDentalDropdownComponent } from './professional-dental-dropdown.component';

describe('ProfessionalDentalDropdownComponent', () => {
  let component: ProfessionalDentalDropdownComponent;
  let fixture: ComponentFixture<ProfessionalDentalDropdownComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ProfessionalDentalDropdownComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ProfessionalDentalDropdownComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
