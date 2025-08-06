import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { EraPostedComponent } from './era-posted.component';

describe('EraPostedComponent', () => {
  let component: EraPostedComponent;
  let fixture: ComponentFixture<EraPostedComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ EraPostedComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(EraPostedComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
