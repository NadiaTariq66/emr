import { Component, OnInit, Input, Output, EventEmitter, OnChanges } from '@angular/core';
import { Observable, of, Subject } from 'rxjs';
import { debounceTime, distinctUntilChanged, switchMap, map, tap, catchError } from 'rxjs/operators';
import { NgbModal, NgbActiveModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { NgSelectComponent } from '@ng-select/ng-select';
import { SettingService } from 'src/app/shared/services';

@Component({
  selector: 'app-pharmacy-attachment-popup',
  templateUrl: './pharmacy-attachment-popup.component.html',
  styleUrls: ['./pharmacy-attachment-popup.component.css']
})
export class PharmacyAttachmentPopupComponent implements OnInit,OnChanges {

  @Input() parentForm;
  @Input() controlName;
  @Input() controlID;
  @Input() formSubmitted;
  @Input('isMultiple') isMultiple = false;
  @Output() selectedPharmacy = new EventEmitter<any>();
  @Output() modalClosed = new EventEmitter<any>();
  pharmacyList = [];
  modalRef:NgbModalRef;
  

  constructor(
    private settingService : SettingService,
    private modalService : NgbModal 
  ) { }

  ngOnInit() {
    this.loadPharmacySearch()
  }
  ngOnChanges(changes){
    if(changes){
      if(changes['formSubmitted']){
        if(changes['formSubmitted']['currentValue']){
          this.formSubmitted = changes.formSubmitted.currentValue;
        }
      }
    }
  }
  onFocusOut(selectRef : NgSelectComponent){
    var value = this.parentForm.controls[this.controlName].value;
    if(value){
      if((typeof value=='string'||typeof value=='undefined') && this.parentForm.controls[this.controlName].dirty){
        this.pharmacyLoading = false;
        if(this.parentForm.controls[this.controlName]){
          this.parentForm.get(this.controlName).reset();
        }
      }
    }else{
      this.parentForm.controls[this.controlName].reset();
      this.pharmacyLoading = false;
    }
    this.pharmacyLookup$.next(null);
    selectRef.filterValue = null;
  }
  
  openPharmacySearchPopup(popupRef){
    if(this.parentForm.controls[this.controlName].status!='DISABLED'){
      this.modalRef = this.modalService.open(popupRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false,size:'lg'});
      this.modalRef.result.then(resultRes=>{
      });
    }
  }

  /************************************************
                  Pharmacy Search 
   ************************************************/
  pharmacy$: Observable<any[]>;
  pharmacyLookup$ = new Subject<string>();
  pharmacyLoading = false;
  private loadPharmacySearch() {
        
    this.pharmacy$ =  this.pharmacyLookup$.pipe(
      debounceTime(200),
      distinctUntilChanged(),
      switchMap(
        term=>
        this.getPharmacyList(term)
      )
     ) 
  }
  getPharmacyList(key){
    if(key){
      if(key.length>=3){
        this.pharmacyLoading = true
        let paramObj:any = {
          name : key,
          page:1,
          start:0,
          limit:1000
        }
        var result= this.settingService.searchPharmacyList(paramObj,true);
        return result.pipe(
          tap((res) => {
            this.pharmacyLoading = false;
            return res;
          }),
          catchError(() => {
            this.pharmacyLoading = false;
            return of([]);
          }));
      }else{
        return of([]);
      }

    }else{
      return of([]);
    }
  }
  onChangePharmacy(pharmacy){
    if(!this.isMultiple){
      if(pharmacy){
        if(pharmacy.pharmacy_id && pharmacy.name){
          this.selectPharmacy(pharmacy);
        }
        else{
          this.selectPharmacy({pharmacy_id :this.parentForm.get(this.controlID).value,name : pharmacy});
        }
      }else{
        this.selectPharmacy('');
      }
    }else{
    }
    
    this.pharmacyLookup$.next(null);
  }
  onClear(){
    if(this.parentForm.controls[this.controlName].status!="DISABLED"){
      if(this.parentForm.controls[this.controlName]){
        this.parentForm.controls[this.controlName].reset();
      }
    }
  }
  /*************************************************/
  selectPharmacy(pharmacy){
    if(this.parentForm.get(this.controlID)){
      if(pharmacy.pharmacy_id){
        this.parentForm.get(this.controlID).setValue(pharmacy.pharmacy_id);
      }else{
        this.parentForm.get(this.controlID).setValue(pharmacy);
      }
    }
    this.selectedPharmacy.emit(pharmacy);
  }
  selectedItem(evt){
    this.onChangePharmacy(evt);
    this.modalRef.close();
  }

}
