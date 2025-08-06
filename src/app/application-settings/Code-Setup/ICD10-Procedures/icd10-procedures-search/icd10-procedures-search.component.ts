import { Component, OnInit, Input, Output, EventEmitter, OnChanges, AfterViewInit, ViewChild, TemplateRef } from '@angular/core';
import { FormBuilder, FormGroup, FormControl } from '@angular/forms';
import {NgbModal, ModalDismissReasons, NgbActiveModal} from '@ng-bootstrap/ng-bootstrap';
import {Observable, of, Subject} from 'rxjs';
import {catchError, debounceTime, distinctUntilChanged, map, tap, switchMap} from 'rxjs/operators';
import { NgSelectComponent } from '@ng-select/ng-select';
import { SettingService, ShareDataService } from 'src/app/shared';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-icd10-procedures-search',
  templateUrl: './icd10-procedures-search.component.html',
  styleUrls: ['./icd10-procedures-search.component.css']
})
export class Icd10ProceduresSearchComponent implements OnInit,OnChanges {

  @Input('form') parentForm:FormGroup;
  @Input('name') controlName : string;
  @Input('id')   controlID:string;
  @Input('formSubmitted')    formSubmitted;
  @Input('validationLabel')  validationLabel = '';
  @Input('fieldRequired')  fieldRequired:boolean = false;
  @Input('cssClass')  cssClass:string = '';
  @Input('helpingVerb')  helpingVerb:string = 'is';

  searchFailed = false;
  activeModal:NgbActiveModal;
  activeListingModal:NgbActiveModal;
  icd10ProcedurePopupSettings:any = {};
  isEdit:boolean = false;
  isEditSelectedCode:boolean = false;
  @ViewChild('addIcd10ProcedurePopupRef') private addIcd10ProcedurePopupRef: TemplateRef<any>;;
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
    this.loadICD10ProcedureSearch();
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
        this.icd10ProceduresLoading = false;
      }
    }else{
      control.reset();
      this.icd10ProceduresLoading = false;
    }
    this.icd10ProceduresLookup$.next(null);
    selectRef.filterValue = null;
  }
  /************************************************
                  ICD-10 Procedure Search 
   ************************************************/
  icd10ProceduresList: Observable<any[]>;
  icd10ProceduresLookup$ = new Subject<string>();
  icd10ProceduresLoading = false;
  private loadICD10ProcedureSearch() {
    this.icd10ProceduresList =  this.icd10ProceduresLookup$.pipe(
      debounceTime(200),
      distinctUntilChanged(),
      switchMap(
        term=>this.getICD10ProcedureList(term)
      )
     ) 
  }
  getICD10ProcedureList(key){
    if(key){
      if(key.length >= 2){
        this.icd10ProceduresLoading = true
        let queryParams:any = {
          code:key,
          is_active: true
        }
        var result = this.settingService.searchICD10ProcedureLookup(queryParams);
       
        return result.pipe(
          tap((res) => {
            this.searchFailed = false;
            this.icd10ProceduresLoading = false;
            return res;
          }),
          catchError(() => {
            this.searchFailed = true;
            this.icd10ProceduresLoading = false;
            return of([]);
          }));
      }else{
        return of([]);
      }

    }else{
      return of([]);
    }
  }
  onChangeIcd10Procedures(evt){
    let id;
    if(evt && evt.id){
      id = evt.id;
    }else{
      id = '';
    }
    if(this.parentForm.get(this.controlID)){ 
        this.parentForm.get(this.controlID).setValue(id);
    }
    this.icd10ProceduresLookup$.next(null);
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
      
      this.activeModal = this.modalService.open(this.addIcd10ProcedurePopupRef, { size: 'lg' });
      this.icd10ProcedurePopupSettings.view = 'popup';
      this.icd10ProcedurePopupSettings.itemId = evt.id;
      this.icd10ProcedurePopupSettings.modalAdd = this.activeModal;

    }else if(evt.event == 'select'){
      if(evt.data && evt.data['is_active']){
        if(this.activeListingModal){
          this.activeListingModal.close();
        }
        let ub04CodeObj = {id : '',code : '',description:''};
        ub04CodeObj.id = evt.data['id']?evt.data['id'] : '';
        ub04CodeObj.code = evt.data['code']?evt.data['code'] : '';
        ub04CodeObj.description = evt.data['description']?evt.data['description'] : '';
          this.parentForm.get(this.controlName).setValue({code : ub04CodeObj.code,id : ub04CodeObj.id,description:ub04CodeObj.description});
          this.parentForm.get(this.controlID).setValue(ub04CodeObj.id);
      }
      else {
        this.toasterService.error('Inactive code selected. please select an active code.');
      }
    }
  }
  openIcd10ProcedurePopupRef(){
    this.isEdit = true;
    this.isEditSelectedCode = true;
    if(this.parentForm.get(this.controlID) && this.parentForm.get(this.controlID).value){
      this.activeModal = this.modalService.open(this.addIcd10ProcedurePopupRef, { size: 'lg' });
      this.icd10ProcedurePopupSettings.view = 'popup';
      this.icd10ProcedurePopupSettings.itemId = this.parentForm.get(this.controlID).value;
      this.icd10ProcedurePopupSettings.modalAdd = this.activeModal;
    }
  }
  codeUpdated(evt){
    this.shareData.setCurrentUpdatedCode('icd10_procedure');
    if(evt && this.isEditSelectedCode == true){
      let fieldObj = this.parentForm.get(this.controlName).value;
      if(fieldObj){
        fieldObj['code'] = evt['updated_name'];
        fieldObj['description'] = evt['updated_description'];
      }
      this.parentForm.get(this.controlName).setValue(fieldObj);
    }
  }

}
