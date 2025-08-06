import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { SharedCptChargeRowComponent } from './shared-cpt-charge-row.component';

describe('SharedCptChargeRowComponent', () => {
  let component: SharedCptChargeRowComponent;
  let fixture: ComponentFixture<SharedCptChargeRowComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ SharedCptChargeRowComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(SharedCptChargeRowComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
