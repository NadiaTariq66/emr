import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { DeniedAdditionalDetailComponent } from './denied-additional-detail.component';

describe('DeniedAdditionalDetailComponent', () => {
  let component: DeniedAdditionalDetailComponent;
  let fixture: ComponentFixture<DeniedAdditionalDetailComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ DeniedAdditionalDetailComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(DeniedAdditionalDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
