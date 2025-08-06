import { Component, OnInit, Input, Output, EventEmitter, OnChanges, AfterViewInit, ViewChild, TemplateRef } from '@angular/core';
import { FormBuilder, FormGroup, FormControl } from '@angular/forms';
import {NgbModal, ModalDismissReasons, NgbActiveModal} from '@ng-bootstrap/ng-bootstrap';
import {Observable, of, Subject} from 'rxjs';
import {catchError, debounceTime, distinctUntilChanged, map, tap, switchMap} from 'rxjs/operators';
import { NgSelectComponent } from '@ng-select/ng-select';
import { SettingService, ShareDataService } from 'src/app/shared';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-ub04-codes-search',
  templateUrl: './ub04-codes-search.component.html',
  styleUrls: ['./ub04-codes-search.component.css']
})
export class Ub04CodesSearchComponent implements OnInit,OnChanges {

  @Input('form') parentForm:FormGroup;
  @Input('name') controlName : string;
  @Input('id')   controlID:string;
  @Input('ub04CodeType') ub04CodeType;
  @Input('formSubmitted')    formSubmitted;
  @Input('validationLabel')  validationLabel = '';
  @Input('fieldRequired')  fieldRequired:boolean = false;
  @Input('cssClass')  cssClass:string = '';
  @Input('helpingVerb')  helpingVerb:string = 'is';

  searchFailed = false;
  activeModal:NgbActiveModal;
  activeListingModal:NgbActiveModal;
  ub04CodePopupSettings:any = {};
  isEdit:boolean = false;
  isEditSelectedCode:boolean = false;
  customPlaceHolder:string = 'Type min. 2 characters';
  keywordSearchLength:number = 2;
  @ViewChild('addUB04CodePopupRef') private addUB04CodePopupRef: TemplateRef<any>;;
  // activeID = '';
  constructor(
    public  fb : FormBuilder, 
    private modalService: NgbModal,
    private settingService: SettingService,
    private shareData : ShareDataService,
    private toasterService: ToastrService,
  ) { }
  ngOnChanges(changes){
    if(changes){
      // Object.keys(changes).forEach((val)=>{
      //   this[val] = changes[val].currentValue;
      // });
      // if(changes && changes.parentForm){
      //   if(changes.parentForm.currentValue){
      //     if(changes.inputControl){
      //       let ctrlVal = changes.parentForm.currentValue.controls[changes.inputControl.currentValue].value
      //       if(ctrlVal==''){
      //         changes.parentForm.currentValue.controls[changes.inputControl.currentValue].setValue(null);
      //       }
      //     }
      //   }
      // }
    }
  }
  ngOnInit() {
    if(this.ub04CodeType == 'occurrence_code') {
      this.customPlaceHolder = 'Type min. 1 character';
      this.keywordSearchLength = 1;
    }
    this.loadUB04CodeSearch();
  }
  openListPopup(popupRef) {
    if(this.parentForm.controls[this.controlName].status!='DISABLED'){
      this.activeListingModal = this.modalService.open(popupRef, { size: 'lg' });
    }
  }
  
  onFocusOutInput(selectRef : NgSelectComponent){
    let control:any = this.parentForm.get(this.controlName);
    if(control.value){
      if(
        (typeof control.value == 'string' || 
        typeof control.value == 'undefined') &&
        control.dirty
      ){
        control.reset();
        this.codeLoading = false;
      }
    }else{
      control.reset();
      this.codeLoading = false;
    }
    this.ub04CodeLookup$.next(null);
    selectRef.filterValue = null;
  }
  /************************************************
                  Code Search 
   ************************************************/
  codesList: Observable<any[]>;
  ub04CodeLookup$ = new Subject<string>();
  codeLoading = false;
  private loadUB04CodeSearch() {
    this.codesList =  this.ub04CodeLookup$.pipe(
      debounceTime(200),
      distinctUntilChanged(),
      switchMap(
        term=>this.getUB04CodeList(term)
      )
     ) 
  }
  getUB04CodeList(key){
    if(key){
      if(key.length >= this.keywordSearchLength){
        this.codeLoading = true
        let queryParams:any = {
          keyword:key,
          code_type : this.ub04CodeType
        }
        var result = this.settingService.searchUB04CodeLookup(queryParams);
       
        return result.pipe(
          tap((res) => {
            this.searchFailed = false;
            this.codeLoading = false;
            return res;
          }),
          catchError(() => {
            this.searchFailed = true;
            this.codeLoading = false;
            return of([]);
          }));
      }else{
        return of([]);
      }

    }else{
      return of([]);
    }
  }
  onChangeUB04Code(evt){
    let id;
    if(evt && evt.id){
      id = evt.id;
    }else{
      id = '';
    }
    if(this.parentForm.get(this.controlID)){ 
        this.parentForm.get(this.controlID).setValue(id);
    }
    this.ub04CodeLookup$.next(null);
  }
  onClear(){
    this.parentForm.get(this.controlName).reset();
    if(this.parentForm.get(this.controlID)){
      this.parentForm.get(this.controlID).reset('');
    }
  }
  /*************************************************/

  clickEventEmit(evt){
    if(evt.event == 'add' || evt.event == 'edit'){
      this.isEdit = evt.event == 'edit' ? true : false;
      this.isEditSelectedCode = this.parentForm.get(this.controlID).value && this.parentForm.get(this.controlID).value == evt.id ? true : false;
      
      this.activeModal = this.modalService.open(this.addUB04CodePopupRef, { size: 'lg' });
      this.ub04CodePopupSettings.view = 'popup';
      this.ub04CodePopupSettings.user = evt.id;
      this.ub04CodePopupSettings.modalAdd = this.activeModal;

    }else if(evt.event == 'select'){
      if(evt.data && evt.data['is_active']){
        if(this.activeListingModal){
          this.activeListingModal.close();
        }
        let ub04CodeObj = {id : '',code : '',description:'',amount:''};
        ub04CodeObj.id = evt.data['id']?evt.data['id'] : '';
        ub04CodeObj.code = evt.data['code']?evt.data['code'] : '';
        ub04CodeObj.description = evt.data['description']?evt.data['description'] : '';
        ub04CodeObj.amount = evt.data['amount']?evt.data['amount'] : '';
        this.parentForm.get(this.controlName).setValue({code : ub04CodeObj.code,id : ub04CodeObj.id,description:ub04CodeObj.description,amount:ub04CodeObj.amount});
        this.parentForm.get(this.controlID).setValue(ub04CodeObj.id);
      }
      else {
        this.toasterService.error('Inactive code selected. please select an active code.');
      }
    }
  }
  openEditUB04CodePopupRef(){
    this.isEdit = true;
    this.isEditSelectedCode = true;
    if(this.parentForm.get(this.controlID) && this.parentForm.get(this.controlID).value){
      this.activeModal = this.modalService.open(this.addUB04CodePopupRef, { size: 'lg' });
      this.ub04CodePopupSettings.view = 'popup';
      this.ub04CodePopupSettings.user = this.parentForm.get(this.controlID).value;
      this.ub04CodePopupSettings.modalAdd = this.activeModal
    }
  }
  codeUpdated(evt){
    this.shareData.setCurrentUpdatedCode(this.ub04CodeType);
    if(evt && this.isEditSelectedCode == true){
      let fieldObj = this.parentForm.get(this.controlName).value;
      if(fieldObj){
        fieldObj['code'] = evt['updated_name'];
        fieldObj['description'] = evt['updated_description'];
      }
      if(this.ub04CodeType == 'value_code') {
        fieldObj['amount'] = evt['amount'];
      }
      this.parentForm.get(this.controlName).setValue(fieldObj);
    }
  }

}
