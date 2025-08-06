import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { AddX12SetupComponent } from './add-x12-setup.component';

describe('AddX12SetupComponent', () => {
  let component: AddX12SetupComponent;
  let fixture: ComponentFixture<AddX12SetupComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ AddX12SetupComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(AddX12SetupComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
