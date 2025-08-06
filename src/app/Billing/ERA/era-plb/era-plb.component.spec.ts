import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { EraPlbComponent } from './era-plb.component';

describe('EraPlbComponent', () => {
  let component: EraPlbComponent;
  let fixture: ComponentFixture<EraPlbComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ EraPlbComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(EraPlbComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
