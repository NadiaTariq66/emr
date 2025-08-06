import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { AddOrderingProviderComponent } from './add-ordering-provider.component';

describe('AddOrderingProviderComponent', () => {
  let component: AddOrderingProviderComponent;
  let fixture: ComponentFixture<AddOrderingProviderComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ AddOrderingProviderComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(AddOrderingProviderComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
