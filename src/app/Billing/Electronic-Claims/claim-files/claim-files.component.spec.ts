import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ClaimFilesComponent } from './claim-files.component';

describe('ClaimFilesComponent', () => {
  let component: ClaimFilesComponent;
  let fixture: ComponentFixture<ClaimFilesComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ClaimFilesComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ClaimFilesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
