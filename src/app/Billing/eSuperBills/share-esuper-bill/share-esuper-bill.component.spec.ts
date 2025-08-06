import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ShareEsuperBillComponent } from './share-esuper-bill.component';

describe('ShareEsuperBillComponent', () => {
  let component: ShareEsuperBillComponent;
  let fixture: ComponentFixture<ShareEsuperBillComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ShareEsuperBillComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ShareEsuperBillComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
