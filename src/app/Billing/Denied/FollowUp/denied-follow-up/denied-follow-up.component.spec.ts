import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { DeniedFollowUpComponent } from './denied-follow-up.component';

describe('DeniedFollowUpComponent', () => {
  let component: DeniedFollowUpComponent;
  let fixture: ComponentFixture<DeniedFollowUpComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ DeniedFollowUpComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(DeniedFollowUpComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
