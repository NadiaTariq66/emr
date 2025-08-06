import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { GenerateClaimComponent } from './generate-claim.component';

describe('GenerateClaimComponent', () => {
  let component: GenerateClaimComponent;
  let fixture: ComponentFixture<GenerateClaimComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ GenerateClaimComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(GenerateClaimComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
