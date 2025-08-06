import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { AddPlanHcfaSettingComponent } from './add-plan-hcfa-setting.component';

describe('AddPlanHcfaSettingComponent', () => {
  let component: AddPlanHcfaSettingComponent;
  let fixture: ComponentFixture<AddPlanHcfaSettingComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ AddPlanHcfaSettingComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(AddPlanHcfaSettingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
