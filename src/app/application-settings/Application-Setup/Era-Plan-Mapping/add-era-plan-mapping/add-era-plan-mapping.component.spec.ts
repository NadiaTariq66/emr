import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { AddEraPlanMappingComponent } from './add-era-plan-mapping.component';

describe('AddEraPlanMappingComponent', () => {
  let component: AddEraPlanMappingComponent;
  let fixture: ComponentFixture<AddEraPlanMappingComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ AddEraPlanMappingComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(AddEraPlanMappingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
