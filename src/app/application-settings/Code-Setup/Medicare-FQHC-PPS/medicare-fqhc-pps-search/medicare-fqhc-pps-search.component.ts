import { Component, OnInit, Input, ViewChild, TemplateRef } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import {NgbModal, NgbActiveModal} from '@ng-bootstrap/ng-bootstrap';
import {Observable, of, Subject} from 'rxjs';
import {catchError, debounceTime, distinctUntilChanged, tap, switchMap} from 'rxjs/operators';
import { NgSelectComponent } from '@ng-select/ng-select';
import { SettingService } from 'src/app/shared/services/setting/setting.service';

@Component({
  selector: 'app-medicare-fqhc-pps-search',
  templateUrl: './medicare-fqhc-pps-search.component.html',
  styleUrls: ['./medicare-fqhc-pps-search.component.css']
})
export class MedicareFqhcPpsSearchComponent implements OnInit {

  @Input('form')              parentForm:FormGroup;
  @Input('name')              controlName : string;
  @Input('id')                controlID:string;
  @Input('formSubmitted')     formSubmitted;
  @Input('validationLabel')   validationLabel = '';
  @Input('isMultiple')        isMultiple:boolean = false;
  @Input('fieldRequired')     fieldRequired:boolean = false;
  @Input('cssClass')          cssClass:string = '';
  @Input('helpingVerb')       helpingVerb:string = 'is';


  searchFailed = false;
  activeModal:NgbActiveModal;
  medicareFQHCPpsPopupSettings:any = {};
  @ViewChild('addMedicareFQHCPpsPopupRef') private addMedicareFQHCPpsPopupRef: TemplateRef<any>;;
  // activeID = '';
  constructor(
    public  fb : FormBuilder, 
    private modalService: NgbModal,
    private settingService: SettingService
  ) { }

  ngOnInit() {
    this.loadMedicareFQHCPpsSearch();
  }
  openListPopup(popupRef) {
    if(this.parentForm.controls[this.controlName].status!='DISABLED'){
      this.activeModal = this.modalService.open(popupRef, { size: 'lg' });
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
        this.medicareFQHCPpsLoading = false;
      }
    }else{
      control.reset();
      this.medicareFQHCPpsLoading = false;
    }
    this.medicareFQHCPpsLookup$.next(null);
    selectRef.filterValue = null;
  }
  /************************************************
                  Medicare FQHC PPS Search 
   ************************************************/
  medicareFQHCPps$: Observable<any[]>;
  medicareFQHCPpsLookup$ = new Subject<string>();
  medicareFQHCPpsLoading = false;
  private loadMedicareFQHCPpsSearch() {
    this.medicareFQHCPps$ =  this.medicareFQHCPpsLookup$.pipe(
      debounceTime(200),
      distinctUntilChanged(),
      switchMap(
        term=>this.getMedicareFQHCList(term)
      )
     ) 
  }
  getMedicareFQHCList(key){
    if(key){
      if(key.length>=3){
        this.medicareFQHCPpsLoading = true
        let queryParams:any = {
          keyword:key,
        }
        var result = this.settingService.searchMedicareFQHCLookup(queryParams);
       
        return result.pipe(
          tap((res) => {
            this.searchFailed = false;
            this.medicareFQHCPpsLoading = false;
            return res;
          }),
          catchError(() => {
            this.searchFailed = true;
            this.medicareFQHCPpsLoading = false;
            return of([]);
          }));
      }else{
        return of([]);
      }

    }else{
      return of([]);
    }
  }
  onChangeMedicareFQHCPps(evt){
    let id;
    if(evt && evt.id){
      id = evt.id;
    }else{
      id = '';
    }
    if(this.parentForm.get(this.controlID)){ 
      if(this.isMultiple == true){
        let idsArr : Array<any> = [];
        for(let i=0;i<evt.length;i++){
          if(evt[i]){
            idsArr.push(evt[i].id);
          }
        }
        if(idsArr.length>0){
          id = idsArr.toString();
        }
        this.parentForm.get(this.controlID).setValue(id);
      }else{
        this.parentForm.get(this.controlID).setValue(id);
      }
    }
    this.medicareFQHCPpsLookup$.next(null);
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
      this.medicareFQHCPpsPopupSettings.modalAdd = this.modalService.open(this.addMedicareFQHCPpsPopupRef, { size: 'lg' });
      this.medicareFQHCPpsPopupSettings.view = 'popup';
      this.medicareFQHCPpsPopupSettings.id = evt.id;
      this.medicareFQHCPpsPopupSettings.mode = evt.event;
    }else if(evt.event == 'select'){
      if(this.activeModal){
        this.activeModal.close();
      }
      if(evt.data){
        let fqhcObj = {id : '',name : ''};
        fqhcObj.id = evt.data['id']?evt.data['id'] : '';
        fqhcObj.name = evt.data['name']?evt.data['name'] : '';
        if(!this.isMultiple){
          this.parentForm.get(this.controlName).setValue({name : fqhcObj.name,id : fqhcObj.id});
          this.parentForm.get(this.controlID).setValue(fqhcObj.id);
        }else{
          let val =this.parentForm.get(this.controlName).value;
          let arr = [];
          if(val){
            arr = val;
          }
          let index = -1;
          if(arr.length>0){
            index = arr.findIndex(function(user){
              return user.id==fqhcObj.id
            });
            //If Already exist then don't push
            if(index==-1){
              arr.push(fqhcObj);
            }
          }else{
            arr.push(fqhcObj);
          }
          if(index == -1){
            if(this.parentForm.get(this.controlID)){
              let val : string = this.parentForm.get(this.controlID).value;
              if(val && val!=''){
                val = val.concat(',' + fqhcObj.id);
              }else{
                val = fqhcObj.id;
              }
              this.parentForm.get(this.controlID).setValue(val);
              this.parentForm.get(this.controlName).setValue(arr);
            }
          }
        }
      }
    }
  }
  openEditFQHCPpsPopup(){
    if(this.parentForm.get(this.controlID) && this.parentForm.get(this.controlID).value && !this.isMultiple){
      this.medicareFQHCPpsPopupSettings.modalAdd = this.modalService.open(this.addMedicareFQHCPpsPopupRef, { size: 'lg' });
      this.medicareFQHCPpsPopupSettings.view = 'popup';
      this.medicareFQHCPpsPopupSettings.id = this.parentForm.get(this.controlID).value;
      this.medicareFQHCPpsPopupSettings.mode = 'edit';
    }
  }
  refreshList = false;
  medicareFQHCPpsUpdated(evt){
    if(evt){
      this.refreshList = Object.assign(false,true);
      let fieldObj = this.parentForm.get(this.controlName).value;
      if(fieldObj){
        for(let i=0;i<fieldObj.length;i++){
          if(fieldObj[i].id==evt['id'])
            fieldObj[i]['name'] = evt['updated_name'];
        }
      }
      this.parentForm.get(this.controlName).setValue(fieldObj);
    }
  }

}
