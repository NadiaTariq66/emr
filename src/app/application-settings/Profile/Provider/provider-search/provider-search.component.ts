import { Component, OnInit, Input, Output, EventEmitter, OnChanges, AfterViewInit } from '@angular/core';
import { FormBuilder, FormGroup, FormControl } from '@angular/forms';
import {NgbModal, ModalDismissReasons, NgbActiveModal} from '@ng-bootstrap/ng-bootstrap';
import {Observable, of, Subject} from 'rxjs';
import {catchError, debounceTime, distinctUntilChanged, map, tap, switchMap} from 'rxjs/operators';
import { CommonSearchService, SettingService } from '../../../../shared';
import { NgSelectComponent } from '@ng-select/ng-select';
import { ToastrService } from 'ngx-toastr';


@Component({
  selector: 'app-provider-search',
  templateUrl: './provider-search.component.html',
  styleUrls: ['./provider-search.component.css']
})
export class ProviderSearchComponent implements OnInit,OnChanges {
  @Input('form') parentForm:FormGroup;
  @Input('name') inputControl : string;
  @Input('id') controlID:string;
  @Input('providerType') providerType:string = 'rendering';
  @Input() formSubmitted;
  @Input('cType') cType = '';
  @Input('validationLabel')validationLabel:string = 'Rendering Provider';
  @Input('isUser')isUser:boolean = false;
  @Input('isMultiple')isMultiple:boolean = false;
  @Output('selectedProvider') selectedProvider:any = new EventEmitter();
  @Input('helpingVerb')helpingVerb:string = 'is';
  @Input('include_inactive') include_inactive:boolean = false;

  model: any;
  searching = false;
  searchFailed = false;
  providersList:any = [];
  closeResult: string;
  activeModal:NgbActiveModal;
  showInputLoader : boolean = false;
  activeID = '';
  constructor(
    public fb:FormBuilder, 
    private modalService: NgbModal,
    private seaerchService:CommonSearchService,
    private settingService: SettingService,
    private toasterService : ToastrService
  ) { }
  ngOnChanges(changes){
    if(changes){
      Object.keys(changes).forEach((val)=>{
        this[val] = changes[val].currentValue;
      });
      if(changes && changes.parentForm){
        if(changes.parentForm.currentValue){
          if(changes.inputControl){
            let ctrlVal = changes.parentForm.currentValue.controls[changes.inputControl.currentValue].value
            if(ctrlVal==''){
              changes.parentForm.currentValue.controls[changes.inputControl.currentValue].setValue(null);
            }
          }
        }
      }
    }
  }
  ngOnInit() {
    this.loadProviderSearch();
  }
  displayProviders(content) {
    if(this.parentForm.controls[this.inputControl].status!='DISABLED'){
      this.activeModal = this.modalService.open(content, { size: 'lg' });
    }
  }
  getAllProviders(){
      this.settingService.getAllProviders('rendering').subscribe(res=>{
        if(res['response']['code']==0){
          this.providersList = res['response']['data'];
        }
      },err=>{
      });
  }
  selectProviderFromList(e){
    if(!this.include_inactive){
      if(e && e['User'] && !e['User']['user_status']){
        this.toasterService.error('Selected provider is inactive, please select an active provider.');
        return;
      }
    }
    if(this.isMultiple==false){
      this.parentForm.get(this.inputControl).setValue(e);
    }else if(this.isMultiple==true){
      let val =this.parentForm.get(this.inputControl).value;
      let arr = [];
      if(val){
        arr = val;
      }
      if(arr.length>0){
        let index = arr.findIndex(function(user){
          return user['User'].id==e['User'].id;
        });
        //If Already exist then don't push
        if(index==-1){
          arr.push(e);
        }
      }else{
        arr.push(e);
      }
     
      this.parentForm.get(this.inputControl).setValue(arr);
    }
    this.activeModal.close();
    let id;
    let user;
    if(e.User){
      id = e.User.id;
      user = e.User;
    }else if(e.id){
      id = e.id;
      user = e;
    }
    if(this.parentForm.get(this.controlID)){
      if(this.isMultiple==true){
        let val : string = this.parentForm.get(this.controlID).value;
        if(val && val!=''){
          val = val.concat(',' + id);
        }else{
          val = '';
          val = val.concat(id);
        }
        this.parentForm.get(this.controlID).setValue(val);

      }else{
        this.parentForm.get(this.controlID).setValue(id);

      }
    }
    this.activeID = id;
    this.selectedProvider.emit({field:this.inputControl,id:id,form :this.parentForm,obj:user});
  }
  onFocusOutInput(selectRef : NgSelectComponent){
    let control:any = this.parentForm.get(this.inputControl);
    if(control.value){
      if(
        (typeof control.value == 'string' || 
        typeof control.value == 'undefined') &&
        control.dirty
      ){
        control.reset();
        this.selectedProvider.emit({field:this.inputControl,id:'',form :this.parentForm });
        this.providerLoading = false;
        // this.providerLookup$.next(null);
        // selectRef.filterValue = null;
      }
    }else{
      if(this.cType=='feeSchedule'){
        control.setValue('All');

      }else{
        control.reset();
      }
      this.selectedProvider.emit({field:this.inputControl,id:'',form :this.parentForm});
      this.providerLoading = false;
     
    }
    this.providerLookup$.next(null);
    selectRef.filterValue = null;
  }
  filterFn(title){
    return function(element){
      return element.specialty_title.toLowerCase() == title.toLowerCase();
    }
  }
  /************************************************
   Provider Search 
   ************************************************/
  providers$: Observable<any[]>;
  providerLookup$ = new Subject<string>();
  providerLoading = false;
  private loadProviderSearch() {
        
    this.providers$ =  this.providerLookup$.pipe(
      debounceTime(200),
      distinctUntilChanged(),
      switchMap(
        term=>
        this.getProviderList(term)
      )
     ) 
  }
  getProviderList(key){
    if(key){
      if(key.length>=3){
        this.providerLoading = true
        let queryParams:any = {
          keyword:key,
        }
        if(!this.isUser){
          queryParams.provider_type = this.providerType;
        }
        if(this.providerType == 'billing' || this.providerType=='rendering'){
          queryParams['all'] = true;
        }
        if(!this.include_inactive){
          queryParams['user_status'] = true;
        }
        var result = this.settingService.searchProviders(queryParams);
       
        return result.pipe(
          tap((res) => {
            this.searchFailed = false;
            this.providerLoading = false;
            return res;
          }),
          catchError(() => {
            this.searchFailed = true;
            this.providerLoading = false;
            return of([]);
          }));
      }else{
        return of([]);
      }

    }else{
      return of([]);
    }
  }
  onChangeProvider(evt){
    let id;
    if(evt && evt.User){
      id = evt.User.id;
    }else if(evt && evt.id){
      id = evt.id;
    }else{
      id = '';
    }
    if(this.parentForm.get(this.controlID)){
      if(this.isMultiple==true){
        let idsArr : Array<any> = [];
        for(let i=0;i<evt.length;i++){
          if(evt[i].User){
            idsArr.push(evt[i].User.id);
          }
        }
        if(idsArr.length>0){
          id = idsArr.toString();
        }
        if(id!=''){
          this.parentForm.get(this.controlID).setValue(id);
        }else{
          this.parentForm.get(this.controlID).setValue(id);
        }
      }else{
        this.parentForm.get(this.controlID).setValue(id);
      }
    }
    this.selectedProvider.emit({field:this.inputControl,id:id,form :this.parentForm});
    this.providerLookup$.next(null);
  }
  onClear(){
    this.parentForm.get(this.inputControl).reset();
    if(this.parentForm.get(this.controlID)){
      this.parentForm.get(this.controlID).reset('');
    }
    this.selectedProvider.emit({field:this.inputControl,id:'',form :this.parentForm});
  }
  /*************************************************/
}
