import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { EsuperBillTemplatesComponent } from './esuper-bill-templates.component';

describe('EsuperBillTemplatesComponent', () => {
  let component: EsuperBillTemplatesComponent;
  let fixture: ComponentFixture<EsuperBillTemplatesComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ EsuperBillTemplatesComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(EsuperBillTemplatesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
