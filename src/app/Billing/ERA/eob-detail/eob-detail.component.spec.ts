import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { EobDetailComponent } from './eob-detail.component';

describe('EobDetailComponent', () => {
  let component: EobDetailComponent;
  let fixture: ComponentFixture<EobDetailComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ EobDetailComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(EobDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
