import { Component, OnInit, Input, OnChanges, ViewChild, TemplateRef, EventEmitter, Output } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import {NgbModal, NgbActiveModal} from '@ng-bootstrap/ng-bootstrap';
import {combineLatest, concat, Observable, of, Subject} from 'rxjs';
import {catchError, debounceTime, distinctUntilChanged, tap, switchMap, map} from 'rxjs/operators';
import { SettingService } from '../../../../shared';
import { NgSelectComponent } from '@ng-select/ng-select';
import { ToastrService } from 'ngx-toastr';
import { isArray } from 'util';


@Component({
  selector: 'app-revenue-code-search',
  templateUrl: './revenue-code-search.component.html',
  styleUrls: ['./revenue-code-search.component.css']
})
export class RevenueCodeSearchComponent implements OnInit {
  @Input('form')              parentForm:FormGroup;
  @Input('name')              controlName : string;
  @Input('formSubmitted')     formSubmitted;
  @Input('validationLabel')   validationLabel = 'Revenue Code';
  @Input('isMultiple')        isMultiple:boolean = false;
  @Input('fieldRequired')     fieldRequired:boolean = false;
  @Input('cssClass')          cssClass:string = '';
  @Input('helpingVerb')       helpingVerb:string = 'is';
  @Input() arrayName;
  @Input() controlID;
  @Input() groupName;
  @Input() formType = '';
  @Input() rowSubmitted;
  @Input() cptRevenueCodeList = [];
  @Output() revenueCodeSelected = new EventEmitter<any>();

  searchFailed = false;
  listActiveModal:NgbActiveModal;
  formActiveModal:NgbActiveModal;
  showInputLoader : boolean = false;
  formPopupSettings;
  @ViewChild('addEditPopupRef') private addEditPopupRef: TemplateRef<any>;;
  // activeID = '';
  constructor(
    public  fb : FormBuilder, 
    private modalService: NgbModal,
    private settingService: SettingService,
    private toasterService : ToastrService
  ) { }
  ngOnInit() {
    this.loadLookupSearch();
  }
  openListPopup(popupRef) {
    if(this.formType=="array") {
      if(this.parentForm.controls[this.arrayName]['controls'][this.groupName].controls[this.controlName].status!='DISABLED'){
        this.listActiveModal = this.modalService.open(popupRef, { size: 'lg' });
      }
    }else {
      if(this.parentForm.controls[this.controlName].status!='DISABLED'){
        this.listActiveModal = this.modalService.open(popupRef, { size: 'lg' });
      }
    } 
  }
  onFocusOutInput(selectRef : NgSelectComponent){
    if(this.formType=="array") {
      var value = this.parentForm.controls[this.arrayName]['controls'][this.groupName].controls[this.controlName].value;
      if(typeof(value)=='object'){
        
      }else if((typeof value=='string'||typeof value=='undefined') && this.parentForm.controls[this.arrayName]['controls'][this.groupName].controls[this.controlName].dirty){
        if(this.parentForm.controls[this.arrayName]['controls'][this.groupName].controls[this.controlName]){
          this.parentForm.controls[this.arrayName]['controls'][this.groupName].controls[this.controlName].setValue(null);
        }
      }
    }else {
      let control:any = this.parentForm.get(this.controlName);
      if(control.value){
        if(
          (typeof control.value == 'string' || 
          typeof control.value == 'undefined') &&
          control.dirty
        ){
          control.reset();
          this.loader = false;
        }
      }else{
        control.reset();
        this.loader = false;
      }
    }
    this.lookupTypeahead$.next(null);
    selectRef.filterValue = null;
  }
  /************************************************
                  Lookup Search 
   ************************************************/
  list$: Observable<any[]>;
  lookupObs$: Observable<any[]>;
  lookupTypeahead$ = new Subject<string>();
  loader = false;
  predefinedRevenueCodeList = [];
  private loadLookupSearch() {
    this.lookupObs$ =  this.lookupTypeahead$.pipe(
      debounceTime(200),
      distinctUntilChanged(),
      switchMap(
        term=>this.searchLookup(term)
      )
     );
     this.list$ = combineLatest([of(this.predefinedRevenueCodeList),this.lookupObs$])
     .pipe(
      map(([predefinedRevenueCodeList,lookupObs$]) => [...predefinedRevenueCodeList, ...lookupObs$])
    );
  }
  searchLookup(key){
    if(key){
      if(key.length>=3){
        this.loader = true
        let queryParams:any = {
          params:{
            keyword:key,
            is_active : true
          }
        }
        var result = this.settingService.getRevenueCodeListing(queryParams,true);
       
        return result.pipe(
          tap((res) => {
            this.searchFailed = false;
            this.loader = false;
            if(res && isArray(res)){
              for(let i=0;i<res.length;i++){
                for(let j=0;j<this.predefinedRevenueCodeList.length;j++){
                  if(res[i] && res[i]['id'] && (res[i]['id'] == this.predefinedRevenueCodeList[j]['id'])){
                    res.splice(i,1);
                  }
                }
              }
            }
            return res;
          }),
          catchError(() => {
            this.searchFailed = true;
            this.loader = false;
            return of([]);
          }));
      }else{
        return of([]);
      }

    }else{
      return of([]);
    }
  }
  onChangeItem(evt){
    if(this.formType=='array') {
      if(evt) {
        this.parentForm.controls[this.arrayName]['controls'][this.groupName].controls[this.controlID].setValue(evt.description);
      }
    }
    // let revenue_code : any = '';
    // if(this.isMultiple){
    //   if(evt && evt[0] && evt[0].revenue_code){
    //     revenue_code = evt[0];
    //   }else{
    //     revenue_code = '';
    //   }
    // }else{
    //   if(evt && evt.revenue_code){
    //     revenue_code = evt;
    //   }else{
    //     revenue_code = '';
    //   }
    // }
    
    // if(this.parentForm.get(this.controlName)){ 
    //   if(this.isMultiple == true){
    //     let idsArr : Array<any> = [];
    //     for(let i=0;i<evt.length;i++){
    //       if(evt[i]){
    //         idsArr.push(evt[i]);
    //       }
    //     }
    //     revenue_code = idsArr;
    //     this.parentForm.get(this.controlName).setValue(revenue_code);
    //   }else{
    //     this.parentForm.get(this.controlName).setValue(revenue_code);
    //   }
    // }
    // this.selectedProvider.emit({field:this.inputControl,id:id,form :this.parentForm});
    this.lookupTypeahead$.next(null);
  }
  onClear(){
    if(this.formType=="array"){
      if(this.parentForm.controls[this.arrayName]['controls'][this.groupName].controls[this.controlName].status!="DISABLED"){
        if(this.parentForm.controls[this.arrayName]['controls'][this.groupName].controls[this.controlID]){
          this.parentForm.controls[this.arrayName]['controls'][this.groupName].controls[this.controlID].setValue('');
        }
        if(this.parentForm.controls[this.arrayName]['controls'][this.groupName].controls[this.controlName]){
          this.parentForm.controls[this.arrayName]['controls'][this.groupName].controls[this.controlName].setValue(null);
        }
      }
    }
    else {
      if(this.parentForm.get(this.controlName).status!="DISABLED") {
        if(this.parentForm.get(this.controlName)){
          this.parentForm.get(this.controlName).setValue(null);
        }
      }
    }
  }
  /*************************************************/

  clickEventEmit(evt){
    if(evt.event == 'add' || evt.event == 'edit'){
      this.formActiveModal = this.modalService.open(this.addEditPopupRef, { size: 'lg' });
      this.formPopupSettings = {};
      this.formPopupSettings.view = 'popup';
      this.formPopupSettings.id = evt.id;
      this.formPopupSettings.modalAdd = this.formActiveModal;
    }else if(evt.event == 'select'){
      if(evt.data && evt.data['is_active'] == "1"){
        if(this.listActiveModal){
          this.listActiveModal.close();
        }
        let revenue_code = evt.data?evt.data : '';
        if(this.formType=='array') {
          this.parentForm.controls[this.arrayName]['controls'][this.groupName].controls[this.controlName].setValue(revenue_code);
          this.parentForm.controls[this.arrayName]['controls'][this.groupName].controls[this.controlID].setValue(revenue_code.description);
        }
        else {
          if(!this.isMultiple){
            this.parentForm.get(this.controlName).setValue(revenue_code);
          }else{
            let val =this.parentForm.get(this.controlName).value;
            let arr = [];
            if(val){
              arr = val;
            }
            let index = -1;
            if(arr.length>0){
              index = arr.findIndex(function(item){
                return item.revenue_code == revenue_code.revenue_code
              });
              //If Already exist then don't push
              if(index==-1){
                arr.push(revenue_code);
              }
            }else{
              arr.push(revenue_code);
            }
            if(index == -1){
              if(this.parentForm.get(this.controlName)){
                let val : string = this.parentForm.get(this.controlName).value;
                if(val && val!=''){
                  val = val.concat(',' + revenue_code);
                }else{
                  val = revenue_code;
                }
                this.parentForm.get(this.controlName).setValue(val);
                this.parentForm.get(this.controlName).setValue(arr);
              }
            }
          }
        }
        
      }else{
        this.toasterService.error('Inactive revenue code cannot be selected.');
      }
    }
  }
  openEditFormPopup(){
    if(this.parentForm.get(this.controlName) && this.parentForm.get(this.controlName).value && !this.isMultiple){
      this.formPopupSettings = {}; 
      this.formActiveModal = this.modalService.open(this.addEditPopupRef, { size: 'lg' });
      this.formPopupSettings.view = 'popup';
      let revenue_code = this.parentForm.get(this.controlName).value;
      this.formPopupSettings.revenue_code = revenue_code;
      this.formPopupSettings.id = revenue_code['id']? revenue_code['id'] : '';
      this.formPopupSettings.modalAdd = this.formActiveModal;
    }
  }
  refreshList = false;
  itemUpdated(evt){
    if(evt){
      this.refreshList = Object.assign(false,true);
    }
  }
  revenueCodeTooltip() {
    if(this.formType=='array') {
      var value = this.parentForm.controls[this.arrayName]['controls'][this.groupName].controls[this.controlID].value;
      if(value) {
          return value;
      }
    }
  }
  ngOnChanges(changes){
    if(changes){
      if(changes.cptRevenueCodeList && changes.cptRevenueCodeList.currentValue){
        // this.list$ = of(changes.cptRevenueCodeList.currentValue);
        this.predefinedRevenueCodeList = changes.cptRevenueCodeList.currentValue;
        this.loadLookupSearch();
        setTimeout(() => {
          this.lookupTypeahead$.next(null);
        }, 100);
      }
    }
  }

}
