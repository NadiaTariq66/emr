import { Component, OnInit, Input, Output, EventEmitter, SimpleChanges, SimpleChange, ViewChild, TemplateRef, OnDestroy, ViewChildren, QueryList } from '@angular/core';
import { CommonSearchService, CommonService, ShareDataService } from '../../../services';
import {FormBuilder, FormGroup, FormControl, Validators } from '@angular/forms';
import {Subject, Subscription} from 'rxjs';
import { NgbDateParserFormatter, NgbDatepickerConfig, NgbModal, NgbCalendar, NgbDate, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { convertDate } from 'src/app/shared/common/common-lib';
import { api_params } from "src/app/shared/services/serviceUrls";
import { Router } from '@angular/router';

@Component({
  selector: 'app-search-form',
  templateUrl: './search-form.component.html',
  styleUrls: ['./search-form.component.css']
})
export class SearchFormComponent implements OnInit,OnDestroy {
@Input('formData') formData:any;
@Input('extraParams') extraParams:any = {};
@Input('defaultSearch') defaultSearch:boolean = false;
@Input('isSearchApplicable') isSearchApplicable:boolean = true;
@Input('submitButtonLabel') submitButtonLabel = 'Search';
@Input('additionalButtons') additionalButtons = [];
@Input('showClearFilter') showClearFilter = true;
@Input('showSearchButton') showSearchButton = true;
@Input('showResetButton') showResetButton = true;
@Input('isReportModule') isReportModule = false;
@Input('reportName') reportName = "";
@Input('isAuditLog') isAuditLog:boolean = false;
@Input('isReportExported') isReportExported = false;

@Input('isPendingScreen') isPendingScreen = false;
uniqueKey = Math.random().toString(36).substring(2, 10);
@Output() results = new EventEmitter<any>();
@Output('getAdvanceSearchFormValue') getAdvanceSearchFormValue = new EventEmitter();
@ViewChild('alertPopup') alertPopup;
sixMonthsDurationExceeded;
modalRef: NgbModalRef;
isPreviewBtnDisabled = false;
  allowNegativeNumbersPatterns = { '0': { pattern: new RegExp('-|[0-9]') }, '9': { pattern: new RegExp('[0-9]') }, };
  private user_id;
  form = this.fb.group({});
  selectedOptions:any = [];
  allSelected:boolean = false;
  parentSearchOptions:any;
  showSearchOptions:boolean = false;
  formChanged:boolean = false;
  searchUrl:string = "";
  searchOptions:any;
  previousUserID:string = "";
  searchingSpecialities = false;
  specialtySearchFailed = false;
  defaultValues:any = {}
  minDateLimit = "";
  lookupLoader  = [];
  batchList = [];
  combos = {
    tax_type:{
      fields:{
        tax_type:{
          label:'Tax Type',
          name:'tax_type',
          value:'SSN',
          type:'select',
          options:[
            {value:"SSN",label:"SSN"},
            {value:"EIN",label:"EIN"},
          ],
          callback: 'toggleTaxType'
        },
        ssn:{name:"ssn",value:"",label:"SSN",type:"text",mask:"000-00-0000"},
        federaltaxid:{name:"federaltaxid",value:"",label:"EIN",type:"text",mask:"00-0000000"},
      }
    },
    print_condition:{
      fields:{
        print_condition:{
          label:'Print Count',
            name:'print_condition',
            value:null,
            type:'select',
            options:[
              {value:"equal",label:"Equal to"},
              {value:"less_then",label:"Less then"},
              {value:"greater_then",label:"Greater then"},
              {value:"range",label:"Range"},
            ],
        },
        print_count:{name:"print_count",value:"",label:"",type:"text",},
        min_print_count:{name:"min_print_count",value:"",label:"Min. Print Count",type:"number",},
        max_print_count:{name:"max_print_count",value:"",label:"Max. Print Count",type:"number",},
      }
    },
    phone_type:{
      fields:{
        phone_type:{
          label:'Phone Type',
          name:'phone_type',
          value:'mobile',
          type:'select',
          options:[
            {value:"mobile",label:"Mobile"},
            {value:"home",label:"Home"},
            {value:"work",label:"Work"},
            {value:"fax",label:"Fax"},
          ]
        },
        phone:{name:"phone",value:"",label:"Number",type:"text"}
      }
    },
    specialty_id:{
      fields:{
        specialty:{name:"specialty_id",value:"",label:"Specialty",type:"text"},
      }
    },
    dates:{
      validateDates:true,
      fields:{
        from_date:{name:'from_date',label:'From Date', type:'datepicker', minDate: null, maxDate: null},
        to_date:{name:'to_date',label:'To Date', type:'datepicker', minDate: null, maxDate: null,disabled:true}
      }
    },
    balance:{
      invalidBalance:false,
      fields:{
        min_balance:{name:'min_balance',label:'Min. Balance', type:'text'},
        max_balance:{name:'max_balance',label:'Max. Balance', type:'text',disabled : true}
      }
    },
    city_state_zip:{
      fields:{
        city:{name:'city',label:'City', type:'text'},
        state:{name:'state',label:'State', type:'text'},
        zip:{name:'zip',label:'Zip', type:'text'}
      }
    },
    
  }
  formSubscription : Subscription;
  formSubmitted : boolean = false;
  isExportToExcelDisabled : boolean = false;
  constructor(
    public searchService: CommonSearchService, 
    public fb:FormBuilder,
    public CommonService: CommonService,
    public ShareData: ShareDataService,
    private dateParser : NgbDateParserFormatter,
    private dpConfigService : NgbDatepickerConfig,
    public calenderService : NgbCalendar,
    private modalService: NgbModal,
    private router: Router
  ) { }
  ngOnInit() {
    this.user_id = localStorage.getItem('user_id');
    this.assembleData(this.formData);
  }
  ngOnChanges(changes: SimpleChanges) {
    if(changes.formData){
      const data: SimpleChange = changes.formData;
      this.formData = data.currentValue;

      //To reset the form value of a control which is unchecked
      if(this.formData && this.formData.selectedOptions){
        this.resetUnselectedOptions(this.formData.selectedOptions);
      }
      this.assembleData(this.formData);
      this.formChanged = true;

      if(!changes.defaultSearch){
        if(changes.formData.currentValue.selectedOptions && changes.formData.currentValue.selectedOptions.length>0){
          this.compareCombosOnLastSelectedValue(changes.formData.currentValue.selectedOptions);
        }
        //This check is used if defaultSearch is already true but search form data dynamicaly changed then
        // we need to submit search again based on our defaultSearch variable.
        // because once defaultSearch changes true emit we can't emit true again change never gets detected on same value
        if((this.searchOptions && this.searchOptions.url && (this.searchOptions.url.indexOf('BillingReports')==-1 && this.searchOptions.url.indexOf('billing_reports')==-1)) && this.defaultSearch){
          this.submitSearch();
        }
      }
      
    }else{
      this.formChanged = false;
    }
    if(changes.extraParams){
      this.extraParams = changes.extraParams.currentValue;
      if(!this.formChanged){
        this.submitSearch();
      }
    }
    if(changes.defaultSearch && changes.defaultSearch.currentValue==true){
      //Initialize disable state of combo controls on basis of default search values 
      this.compareCombosOnLastSelectedValue(this.selectedOptions);
      this.bindMultiSelectLastSelectedValue();
      this.submitSearch();

    }else{
      // this.compareCombosOnLastSelectedValue(this.selectedOptions);

    }
    if(changes.isReportExported && changes.isReportExported.currentValue==true){
      this.isExportToExcelDisabled = false;
    }
  }
  compareCombosOnLastSelectedValue(options){
    for(let i in options){
      if(options[i].name=='dates'){
        this.compareDates(options[i]);
      }
      else if(options[i].name=='balance'){
        let b1 = options[i].fields?options[i].fields['min_balance']['name'] : 'min_balance';
        let b2 = options[i].fields?options[i].fields['max_balance']['name'] : 'max_balance';
        this.compareBalance(b1,b2);
      }
      for(let evt in options[i].events){
        if(evt != 'select'){
          options[i].events[evt](options[i],i,this.form,this.searchOptions,true);
        }
      }

    }

  }
  /********************************
   If any option is unselected/unchecked
   and that control also exist in the form
   then its value must be reset in form
   so that it can't used in advance search
   anymore
   ********************************/
  resetUnselectedOptions(selectedOpts){
    if(selectedOpts.length==0){
      this.form.controls = {};
    }else{
      for(let ctrl in this.form.controls){
        let ctrlFound=false;
        for(let i=0;i<selectedOpts.length;i++){
          if(selectedOpts[i].templateContolList && selectedOpts[i].templateContolList.length>0){
            for(let j=0;j<selectedOpts[i].templateContolList.length;j++){
              if(selectedOpts[i].templateContolList[j]==ctrl){
                ctrlFound = true;
                break;
              }
            }
            if(ctrlFound){
              break;
            }

          }else if(selectedOpts[i].name==ctrl){
              ctrlFound = true;
              break;
          }else if(selectedOpts[i].type=='combo'){
            for(let controlName in selectedOpts[i].fields){
              if(selectedOpts[i].fields[controlName].name==ctrl){
                ctrlFound = true;
                break;
              }
            }
            if(ctrlFound){
              break;
            }
          }
          
        }
        if(ctrlFound==false){
          // this.form.controls[ctrl].reset();
          this.form.removeControl(ctrl);
        }

      }
    }

  }
  // Search General / core Functions **********************************************

  equals(a,b){
    Object.keys(a).forEach(key => {
      if(a[key] != b[key]){
        return false;
      }
    });
    return true;
  }
  assembleData(data){
    if(data && data.selectedOptions){
      this.selectedOptions = data.selectedOptions;
      this.searchOptions = data.searchOptions;
      if(data.searchOptions){
        if(data.searchOptions.urlPrefix){
          this.searchUrl = api_params[data.searchOptions.urlPrefix];
        }else if(data.searchOptions.url){
          this.searchUrl = data.searchOptions.url;
        }
      }
    }
    this.addControls(this.selectedOptions);
    this.setFormSubscription();
  }
  addControls(options){
    options.forEach(e => {
      
      // if(!this.form.contains(e.name)){
        if(e.type == 'combo'){
          //Last Select value will be added first here in already existing combo obj
          //So that with Object.assign function below lastSelectedValue must be copied too.
          if(e.fields && e.fields.length>0){
            for(let f in e.fields){
              if(e.fields[f]['defaultSearch'] && e.fields[f]['defaultSearch']==true){
                if(this.combos[e.name].fields[f]){
                  this.combos[e.name].fields[f]['defaultSearch'] = e.fields[f]['defaultSearch'];
                  this.combos[e.name].fields[f]['lastSelectedValue'] = e.fields[f]['lastSelectedValue'];
                }
              }
            }
          }else{
            if(e['defaultSearch'] && e['defaultSearch']==true){
              for(let f in this.combos[e.name].fields){
                if(this.combos[e.name].fields[f].name == e.name){
                  
                  this.combos[e.name].fields[f]['defaultSearch'] = e['defaultSearch'];
                  this.combos[e.name].fields[f]['lastSelectedValue'] = e['lastSelectedValue'];
                }
              }

            }
            //Don't know why we used these lines but it's causing problems
            //for multiple combos ie balance, if we have multiple combos then last one overrides the
            //first one so commenting this below check (Umer Ali)
            // if(!this.searchOptions['is_multiple_dates'])
            //    e.fields = Object.assign(this.combos[e.name].fields,e.fields);
          }

          /*******************************
           To disable any combo option 
           **********************************/
          if(e.disabled && e.disabled.length>0){
            if(e.fields[e.name]){
              if(e.fields[e.name]['options']){
                var disableArr : Array<any> = e.disabled;
                for(let i in e.fields[e.name]['options']){
                  if(disableArr.indexOf(e.fields[e.name]['options'][i].value)>=0){  
                    e.fields[e.name]['options'].splice(i,1);
                    // e.fields[e.name]['options'][i]['disabled'] = true;
                  }
  
                }
  
              }
  
            }
          }
          /***********************************/
          

          let fields = this.getComboFields(e.fields);

          this.addControls(fields);
        }else if(e.type == 'multicheckbox'){
          let fields : Array<any> = this.getComboFields(e.fields);

          //To add the parent form control of the above fields
          fields.unshift({name : e.name});
          this.addControls(fields);
        }else if(e.type == 'template'){
          for(let key in e.form.controls){
            // if(!this.form.contains(key)){
              for(let index=0;index<this.selectedOptions.length;index++){
                //defaultTemplateValues will be set from searchOptions
                //it is used as last selected value for templates when user 
                //come back in list after add/delete/edit operation 
                if(this.selectedOptions[index].defaultTemplateValues && Object.keys(this.selectedOptions[index].defaultTemplateValues).indexOf(key)>-1){
                  if(this.selectedOptions[index].defaultSearch){
                    e.form.controls[key].setValue(this.selectedOptions[index].defaultTemplateValues[key]);
                  }
                  else{
                    e.form.controls[key].reset();
                  }
                  break;
                }else{
                  
                }
              }
              if(!this.form.get(key)){
                this.form.addControl(key,e.form.controls[key]);
              }else{
                if(this.form.get(key)){
                  this.form.get(key).setValue(e.form.controls[key].value);
                }
              }
            // }else{

            // }
          }
        }else if(e.type == 'datepicker' || e.type=='dateTimePicker'){
          let validators : Array<any>  = [];
          // if(e.validators){
          //   Object.keys(e.validators).forEach(v => {
          //     if(v=='required'){
          //       validators.push(Validators.required);
          //     }
          //   });
          // }
          let v = null;
          if(e.defaultSearch){
            v = e.lastSelectedValue;
          }else if(e.value){
            v = e.value;
          }else if(this.form.get(e.name)){ 
            v = this.form.get(e.name).value;
          }
          v = this.ShareData.convertDate(v,true);
          if(!this.form.get(e.name)){
            this.form.addControl(e.name,new FormControl({
              value:v,
              disabled:e.disabled
            },validators));
          }else{
              this.form.get(e.name).setValue(v);
          }
          if(e.value && e.value != ''){
            this.defaultValues[e.name] = v;
          }
        
        }else{
          if(e.type == 'lookup'){
            if(!e.model){
              e.model = 'option_id';
            }
            if(e.radio_label)
            {
              if(e.radio_label['value']){
                this.defaultValues[e.radio_label['name']] = e.radio_label['value'];
              }
              if(!this.form.get(e.name)){
                this.form.addControl(e.radio_label['name'],new FormControl(
                    e.radio_label['value']
                ));
              }else{
                if(this.form.get(e.radio_label['name'])){
                  this.form.get(e.radio_label['name']).setValue(e.radio_label['value']);
                }
              }
            }
          }
          else if(e.type == 'multiselect'){
            if(!e.model){
              e.model = 'option_id';
            }
          }
          
          if(!this.form.get(e.name)){
            this.form.addControl(e.name,new FormControl({
                value:e.defaultSearch?e.lastSelectedValue : e.value,
                disabled:e.disabled
              })
            );
          }else{
            let controlValExist = false;
            for(let key in e){
              if(key == 'value'){
                controlValExist = true;
                break;
              }
            }
            let value = '';
            if(e.defaultSearch){
              value = e.lastSelectedValue;
            }else if(controlValExist){
              value = e.value? e.value : this.form.get(e.name).value;
            }else{
              value = this.form.get(e.name).value;
            }
            //let value = e.defaultSearch?e.lastSelectedValue : (controlValExist?e.value : this.form.get(e.name).value);
            this.form.get(e.name).setValue(value);
          }
          
          if(e.value && e.value != ''){
            this.defaultValues[e.name] = e.value;
          }
          if(e.type == 'lookup' || e.type == 'multiselect'){
            if(!this.lookupList[e.name]){
              if(e.lookupType != 'typeahead'){
                this.getLookupList(e);
              }
            }
            
          }
        }
      // }
    });
  }
  getComboFields(fields){
    let collection:any = [];
    Object.keys(fields).forEach(element => {
      collection.push(fields[element]);
    });
    return collection;
  }

  /*******************************
   If any advance search option is
   retained then on clear filter reset
   its property.
   ********************************/
  resetDefaultSelectedOptions(opts){
    for(let key in opts){
      if(opts[key].fields){
        this.resetDefaultSelectedOptions(opts[key].fields);
      }
      delete opts[key].defaultSearch;
      delete opts[key].lastSelectedValue;
    }
  }
  clearForm(close:boolean = false,is_reset=false){
    //To reset the list settings on clear/reset
    this.ShareData.clearLocalData('list-setting');
    // this.form.reset();
   for (let controlName in this.form.controls) {
      let control = this.form.controls[controlName];
      if (!control.disabled) {
        control.enable();
        control.reset();
      }
    } 
    this.resetDefaultSelectedOptions(this.selectedOptions);
    this.setDefaults(this.selectedOptions);
    this.form.patchValue(this.defaultValues);
    this.compareCombosOnLastSelectedValue(this.selectedOptions);

    if(this.searchOptions && this.searchOptions.url && this.searchOptions.url.indexOf('BillingReports')>=0 && is_reset){
      return; // For Reports no need to reload on Reset.
    }

    if(close){
      this.results.emit({
        searchOptions: this.searchOptions
      });
    }else{
      this.results.emit({});
      this.submitSearch(true);
    }
  }
  setDefaults(options){
    options.forEach(e => {
      if(e.type == 'combo'){
        if(e.name=='balance'){
          let b1 = e.fields?e.fields['min_balance']['name'] : 'min_balance';
          let b2 = e.fields?e.fields['max_balance']['name'] : 'max_balance';
          this.compareBalance(b1,b2);

        }
        if(e.name=='dates'){
          this.compareDates(e);

        }
      }else if(e.type == 'template'){
        e.form.controls[e.name]? e.form.controls[e.name].patchValue(''):"";
        e.form.controls[e.name+'_name']? e.form.controls[e.name+'_name'].patchValue(null):"";
      }else{
        if(this.form.get(e.name) && e.value && e.value != ''){
          // this.form.controls[e.name].setValue(e.value);
          if(e.name == 'tax_type'){
            this.toggleTaxType(this.form);
          }
        }
      }
      for(let i in e.events){
        if(i != 'select'){
          e.events[i](e,i,this.form,this.searchOptions);
        }
      }
      
    });
  }
  checkCallback(s,event,ctrlName=''){
    
    let eventName = (typeof event == 'string')?event:event.type;
    if(s.events && eventName != 'select'){
      s.events[eventName](s,event,this.form,this.searchOptions,ctrlName);
    }
    if(s.child_disable_for_value && s.child_name && this.form.controls[s.child_name]){
      if(this.form.controls[s.name].value == s.child_disable_for_value){
        this.form.controls[s.child_name].setValue(null,{emitEvent: false});
        this.form.controls[s.child_name].disable();
      }
      else{
        this.form.controls[s.child_name].enable();
      }
    }
  
  }
  // Utility Functions ****************************************************

  toggleDatepicker(dpRef,ctrlName){
    if(ctrlName=="effective_start_date"){
     // this.minDateLimit = "";
      this.dpConfigService.minDate =  null;

    }else if(ctrlName=="effective_end_date"){
      if(this.form.get('effective_start_date') ){
      //this.minDateLimit = this.form.get('effective_start_date').value;
      this.dpConfigService.minDate =  this.form.get('effective_start_date').value;
        
      }
    }
    dpRef.toggle();
  }
  getDateVal(s,type){
    return this.form.controls[s.fields[type].name].value;
  }
  clearInvalidDatepicker(s){
    if(s && s.fields){
      //This check is for combo dates
      Object.keys(s.fields).forEach(val=>{
        let dateVal = this.form.controls[s.fields[val].name].value
        if(!dateVal && s.fields[val].defaultSelectedOnFocusOut){
          this.form.controls[s.fields[val].name].setValue(this.getToday());
        }else if(typeof dateVal =='string' ){
          if(s.fields[val].defaultSelectedOnFocusOut){
            this.form.controls[s.fields[val].name].setValue(this.getToday());
          }else{
            this.form.controls[s.fields[val].name].reset();
          }
        }
      });
      this.compareDates(s);
    }else if(this.form.get(s)){
      //This check is for single datepicker
      if(typeof this.form.controls[s].value =='string' ){
        this.form.controls[s].reset();
      }

    }
  }
  compareDates(s){
    let from = this.form.controls[s.fields['from_date'].name].value;
    let to = this.form.controls[s.fields['to_date'].name].value;
    if(s.fields['to_date'].disabled==true && from && from != ''){
      this.form.controls[s.fields['to_date'].name].enable();
      s.fields.to_date.minDate = from;
    }else if(s.fields['to_date'].disabled==true){
        this.form.controls[s.fields['to_date'].name].setValue(null);
        this.form.controls[s.fields['to_date'].name].disable();
    }
    if(from && from != ''){
      s.fields.to_date.minDate = from;
      if(from && to){
        let fromDate = new Date(from.year, from.month, from.day);
        let toDate = new Date(to.year, to.month, to.day);
        if(fromDate > toDate){
          s.dateError = true
        }else{
          s.dateError = false;
        }
      }else{
        s.dateError = false;
      }
    }
  }
  
  compareBalance(min_balance = 'min_balance' , max_balance = 'max_balance'){
      var minVal = parseFloat(this.form.controls[min_balance].value);
      var maxVal = parseFloat(this.form.controls[max_balance].value);
      if(minVal || minVal==0){
        this.form.controls[max_balance].enable({onlySelf:true,emitEvent:false});
      }else{
        this.form.controls[max_balance].reset();
        this.form.controls[max_balance].disable({onlySelf:true,emitEvent:false});
      }
      if(maxVal || maxVal==0){
        if(maxVal<minVal){
          this.form.controls[max_balance].setValidators([Validators.min(minVal)]);
          this.form.controls[max_balance].setErrors({min:true});
          this.form.controls[max_balance].updateValueAndValidity();
        }else{
          this.form.controls[max_balance].clearValidators();
          this.form.controls[max_balance].updateValueAndValidity();
        }

      }else{
        this.form.controls[max_balance].clearValidators();
        this.form.controls[max_balance].updateValueAndValidity();
      }
  }
  getDateObj(date){
    date = new Date(date);
    return {
      day:date.getDate(),
      month:date.getMonth(),
      year:date.geFullYear(),
    }
  }
  // Combo functions ********************************************************

  toggleTaxType(form){
    let selectedTaxType = form.get('tax_type').value.toLowerCase();
    let otherType;
    if(selectedTaxType == 'ssn'){
      otherType = 'federaltaxid';
    }else{
      otherType = 'ssn';
      selectedTaxType = 'federaltaxid';
    }
    form.controls[otherType].reset('');
    // form.removeControl(otherType);
    // form.addControl(selectedTaxType,new FormControl(''));
  }

  togglePrintCondition(form){
    let val = form.get('print_condition').value.toLowerCase();
    if(!val)
       form.controls['print_count'].reset('');
  }

  // lookup functions ********************************************************
  list
  categoryLookupClick$ = new Subject<string>();
  categoryLookupFocus$ = new Subject<string>();
  lookupList:any = {};

  getLookupList(e, keyword:string = ''){
    let params:any = {};
    let extraData : Array<any> = [];

    if(e.params){
      params = e.params;
      Object.keys(e.params).forEach((key,val)=>{
        //This option is for PAYMENT_BY Lookup
        //If self_pay_required option exist in params then 
        //PATIENT is added in lookup list
        if(key=='self_pay_required' && e.params[key]){
          extraData.push({name : 'PATIENT' ,[e.model] : '-1' });
        }
      });
    }
    params.keyword =params.keyword?params.keyword : keyword;
    this.lookupList[e.name] = [];
    
    let data = {
      params: params,
      url:e.lookupUrl
    }
    // this.ShareData.showHideLoader('show');
    if(this.lookupLoader[e.name]){
      this.lookupLoader[e.name] = true;
    }else{
      let arr = [];
      this.lookupLoader[e.name] = arr;
      this.lookupLoader[e.name] = true;

    }
    if(!e.api || (e.api && !e.api.isManualLookup)){
      this.searchService.getLookupList(data).subscribe(res=>{
        // this.ShareData.showHideLoader('hide');
        this.lookupLoader[e.name] = false;
        let response = res['response'];
        if(response.code==0){
          let resData = e.dataObjectName?response['data'][e.dataObjectName]:response['data'];
          this.lookupList[e.name] = resData.map((i) => { 
            i.name = i["User"]?i["User"]["name"]:(i["name"]?i["name"]:(i["title"]?i["title"] : i[e.bindLabel])); 
            i.id = i["User"]?i["User"]["id"]:i["id"];
            i.option_id = i["User"]?i["User"]["id"]:(i["option_id"]?i["option_id"]:i["id"]);
            i['bindValueModel'] = e.model;
            return i; });
            if(e.api && e.api.chooseAll){
              // this.lookupList[e.name].unshift({
              //   name : 'Choose All',
              //   id : null,
              //   option_id : null
              // });
              e.placeholder = 'All';
            }
            if(e.api && e.api.excluded_items)
            {
              var items = e.api.excluded_items.split(',');
              var sorter = this.lookupList[e.name].filter(function(item) {
                return !items.includes(item.option_id.toString()); 
              })
              this.lookupList[e.name] = sorter;
            }
            if (e.api && e.api.include_items && e.api.include_items.length>0) {
               let include_items = e.api.include_items;
                // Add item only if it doesn't already exist
                include_items.forEach(item => {
                  let option_id = item.option_id?item.option_id:item.id;
                  // Add item only if it doesn't already exist
                  if (!this.lookupList[e.name].some(existingItem => existingItem.option_id.toString() == option_id)) {
                    this.lookupList[e.name].push(item);
                  }
                });
            }
          this.form.addControl(e.name+'Model',new FormControl(e.value));
          //If lookup is not cached then response comes late that's
          //why we have to check again.
          if(this.defaultSearch || e.defaultSearch){
            this.bindMultiSelectLastSelectedValue(e.name);
          }
        }
      },err=>{
        this.lookupLoader[e.name] = false;
  
      });
    }else if(e.api && e.api.isManualLookupData){
      this.lookupLoader[e.name] = false;
      let response = e.api.isManualLookupData? e.api.isManualLookupData : {data : []};
      let resData = e.dataObjectName?response['data'][e.dataObjectName]:response['data'];
      this.lookupList[e.name] = resData.map((i) => { 
        i.name = i["User"]?i["User"]["name"]:(i["name"]?i["name"]:(i["title"]?i["title"] : i[e.bindLabel])); 
        i.id = i["User"]?i["User"]["id"]:i["id"];
        i.option_id = i["User"]?i["User"]["id"]:(i["option_id"]?i["option_id"]:i["id"]);
        i['bindValueModel'] = e.model;
        return i; });
        if(e.api && e.api.chooseAll){
          // this.lookupList[e.name].unshift({
          //   name : 'Choose All',
          //   id : null,
          //   option_id : null
          // });
          e.placeholder = 'All';
        }
        if(e.api && e.api.excluded_items)
        {
          var items = e.api.excluded_items.split(',');
          var sorter = this.lookupList[e.name].filter(function(item) {
            return !items.includes(item.option_id); 
          })
          this.lookupList[e.name] = sorter;
        }
      this.form.addControl(e.name+'Model',new FormControl(e.value));
      //If lookup is not cached then response comes late that's
      //why we have to check again.
      if(this.defaultSearch || e.defaultSearch){
        this.bindMultiSelectLastSelectedValue(e.name);
      }
    }
  }
  typecheck(s:any,eventKeyword){
    if(s.lookupType == 'typeahead'){
      if(eventKeyword.length > 2){
        this.getLookupList(s,eventKeyword)
      }
    }
  }
selectLookupItem(e,name){
  if(e.item.id){
    this.form.controls[name].setValue(e.item.id);

  }else if(e.item.User.id){
    this.form.controls[name].setValue(e.item.User.id);

  }
}
  onFocusOutInput(e,name){
    setTimeout(() => {
      let val = this.form.controls[name+'Model'].value;
      if(typeof val == 'string' || typeof val == 'undefined'){
        this.form.controls[name+'Model'].reset('');
      }
    }, 200); 
  }
  formatter(x){
    if(x.title){
      return x.title;
    }else if(x.name){
      return x.name;
    }else if(x.User){
      return x.User.name;
    }else{
      return x;
    }
  }

  // Submit ********************************************************

  collectData(fields,data){
    let val:any;
    fields.forEach(e=>{
      if(e.type == 'combo'){
        let fields = this.getComboFields(e.fields);
        this.collectData(fields,data);        
      }else{
        if(this.form.get(e.name)){
          val = this.form.get(e.name).value;
          if(val && val != ''){
            data[e.name] = val;
          }
        }
      }
    });
    data = this.attachExtraParams(data);
    return data;
  }
  attachExtraParams(data){
    let params = this.extraParams;
    if(params){
      Object.keys(params).forEach(key => {
        //Extra param should not override the value
        //If value already exist in the form.
        if(!data[key]){
          data[key] = params[key];
        }
      });
    }
    return data;
  }
  beforeSubmitSearch(data,resetPage:boolean=false){
    this.parseDates(this.selectedOptions,data);
    data = this.filterNullValues(data);
    data = this.attachExtraParams(data);
    if(resetPage && data['page'] ){
      data['page'] = 1;
    }
    // This is very specfic check for only Provider Screen, don't reuse this:p
    if(this.searchOptions && this.searchOptions['isProvider'])
    {
      if(data['active']=='all')
      {
        data['all'] = true;
        delete data['active'];
      }
    }
    data['isFormValid'] = this.form.valid; 
  }
  
  parseDates(fields,data){
    fields.forEach(e=>{
      if(e.type == 'multiselect'){
          data[e.name] =  Array.isArray(data[e.name]) ? data[e.name].join(",") : data[e.name];
      }else if(e.type == 'lookup' && e.api && e.api.multiple){
        let lookupSelectedValue = [];
        if(Array.isArray(data[e.name])){
            let lookupVal = data[e.name];
            for(let i=0;i<lookupVal.length;i++){
              if(lookupVal[i][e.model]){
                lookupSelectedValue.push(lookupVal[i][e.model]);
              }
            }
            if(lookupSelectedValue.length>0){
              data[e.name] = lookupSelectedValue;
            }
        }
        data[e.name] =  Array.isArray(data[e.name]) ? data[e.name].join(",") : data[e.name];
      }
      else if(e.type == 'combo' && e.name == 'dates'){
        let fields = this.getComboFields(e.fields);
        this.parseDates(fields,data);        
      }else if(e.api && e.api.type == 'inputDatepicker' && e.api['format']){
        data[e.name] = this.ShareData.convertDate( data[e.name],false, e.api['format']);
      }else if(e.type == 'checkbox' && e.api && e.api.useValue == 'binary'){
        if(data[e.name]){
          data[e.name] = 1;
        }else{
          data[e.name] = 0;
        }

      }else{
        if(e.type == 'datepicker' && this.form.get(e.name)){
          data[e.name] = convertDate(this.dateParser.format(data[e.name]));
        }
      }
      if (Array.isArray(e.labelCheckBox) && e.labelCheckBox.length>0) {
        e.labelCheckBox.forEach(cb => {
          data[cb.ctrlName] = cb.value;
        });
      }
    });
  }
  filterNullValues(data){
    Object.keys(data).forEach(e=>{
      if(!data[e] 
        || data[e] == null 
        || data[e] == undefined 
        || data[e] == "undefined--undefined"
        ){
        delete data[e];
      }
    });
    return data;
  }
  submitSearch(resetPage:boolean = false,additional_button_key=null,isCallFromDateAlertPopup:boolean = false,isExportToExcel_Btn_Clicked = false){
    this.formSubmitted = true;
    console.log(this.formData);
    let data = {};
    let httpRequest = this.formData?this.formData.searchOptions?this.formData.searchOptions.httpRequest?this.formData.searchOptions.httpRequest : 'GET' : 'GET' : 'GET';
    data = this.form.getRawValue();
    this.beforeSubmitSearch(data,resetPage);
    
    if(this.searchUrl == 'encounters/global_encounter_list.json'){
      delete data['patient_name'];
    }
    if(data['isExcludeEncounterType'] && data['encounter_visit_type']){
      data['exclude_encounter_visit_type']=data['encounter_visit_type'];
      delete data['encounter_visit_type'];
      delete data['isExcludeEncounterType'];
    }else if(data['isExcludeEncounterType'] && !data['encounter_visit_type']){
      delete data['isExcludeEncounterType'];
    }
    let obj = {params:data,url:'',lookupList: this.lookupList};
    if(this.searchUrl){
      obj.url = this.searchUrl;
    }
    if(this.form.valid){

      if((this.searchOptions && this.searchOptions.url && (this.searchOptions.url.indexOf('BillingReports')>=0 || this.searchOptions.url.indexOf('billing_reports')>=0))){
        if(additional_button_key){
          this.isExportToExcelDisabled = isExportToExcel_Btn_Clicked;
        }
      }
      if(additional_button_key)
      {
        if(this.modalRef){
          this.modalRef.close();
        }
        obj['additionalButtonKey'] = additional_button_key;
        if(isCallFromDateAlertPopup){
          obj['isCallFromDateAlertPopup'] = isCallFromDateAlertPopup;
        }
        this.results.emit(obj);
      }
      else if(this.sixMonthsDurationExceeded){
        this.modalRef = this.modalService.open(this.alertPopup,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' ,windowClass: 'md-modal-window' , keyboard : false});
      }
      else if(this.isSearchApplicable){
        this.ShareData.showHideLoader('show');
        if(obj && obj.url){
          this.searchService.searchItem(obj,httpRequest).subscribe(res=>{
            this.ShareData.showHideLoader('hide');
            let response = res['response'];
            if(data['page'] == 1){
              response.resetPagination = true;
            }
            response['search-params'] = obj.params;
            this.results.emit(response);
          },err=>{
            this.ShareData.showHideLoader('hide');
          });
        }
      }else{
        this.results.emit(obj);
      }
    }else{
    }
  }


  lookupItemAdded(evt,s){
    if(s.api && s.api.sortByAdd){
      if(this.lookupList[s.name] && this.lookupList[s.name].length>0){
        this.lookupList[s.name] = this.lookupList[s.name].filter(item=>item[s.model]!=evt[s.model]);
        this.lookupList[s.name].unshift(evt);
      }
    }
  }
  getToday(){
    return this.calenderService.getToday();
  }
  ngOnDestroy(){
    if(this.formSubscription){
      this.formSubscription.unsubscribe();
    }
    
  }

  setFormSubscription(){
      if(!this.formSubscription){
        this.formSubscription = this.form.valueChanges.subscribe(values=>{
          if(values){
            if(this.isAuditLog){
              let userID = values['user_id'];
              if (!this.previousUserID||!userID || userID != this.previousUserID) {
                this.previousUserID = userID;
                if ( values['user_id'] && values['user_id_name'] && values['user_id_name'] ['User']) {
                  this.patchUserDate(values);
                }
              }
            }
            // ONLY FOR REPORTS
            if((this.searchOptions && this.searchOptions.url && (this.searchOptions.url.indexOf('BillingReports')>=0 || this.searchOptions.url.indexOf('billing_reports')>=0)) || this.isReportModule){
              this.ValidateReportsDateRules();
              if(this.router.url.indexOf('aging')>=0){
                if(values.to_date )
                  this.isPreviewBtnDisabled = true;
                else
                  this.isPreviewBtnDisabled = false;
              }
              if(this.router.url.indexOf('report/patient-reports/demographics-report')>=0 || this.router.url.indexOf('report/insurance-reports/consolidated-billing-report')>=0
                 || this.router.url.indexOf('report/charges-reports/user-activity-report')>=0 || this.router.url.indexOf('report/ar-reports/dos-aging-report')>=0 
                 || this.router.url.indexOf('ccm-consolidated-report')>=0 || this.reportName == 'claim_summary_report' || this.reportName == 'total_adjustment_report'){
                this.showSearchButton = false;
              }
            }
            this.validateRequiredFieldRule();
          }
          this.beforeSubmitSearch(values);
          this.getAdvanceSearchFormValue.emit(values);
    
        });
      }
  }
  patchUserDate(values){     
      let today=this.ShareData.convertDate(this.ShareData.getToday());
      let userObj=values['user_id_name']['User'];
      if(userObj['shift_from_time']!="00:00:00" && userObj['shift_to_time']!="00:00:00"){
        let shiftFrom = userObj['shift_from_time'].split(' ')[0].split(':');
        let shiftTo = userObj['shift_to_time'].split(' ')[0].split(':');
         // Convert 12:00 AM to 00:00
        if (userObj['shift_from_time'].includes('AM') && shiftFrom[0] === '12') {
          shiftFrom[0] = '00';
        }
        if (userObj['shift_to_time'].includes('AM') && shiftTo[0] === '12') {
          shiftTo[0] = '00';
        }
        // If the time is in the PM, add 12 to the hour value
        if (userObj['shift_from_time'].includes('PM') && shiftFrom[0] !== '12') {
          shiftFrom[0] = String(Number(shiftFrom[0]) + 12);
        }
        if (userObj['shift_to_time'].includes('PM') && shiftTo[0] !== '12') {
          shiftTo[0] = String(Number(shiftTo[0]) + 12);
        }
         let start_time = shiftFrom.join(':');
         let end_time= shiftTo.join(':');
        this.form.controls['start_date'].setValue(today.concat(' '+start_time),{emitEvent: false});
        this.form.controls['end_date'].setValue(today.concat(' '+end_time),{emitEvent: false});
      }     
  }
  ValidateReportsDateRules()
  {
      var group_combos = this.selectedOptions.filter(p=>(p.type =='combo' && p.is_Group_Required) || (p.type =='datepicker'));
      var res = this.checkformIsEmpty();
      var custom_message  = group_combos.length == 1 ? 'Date is Required.' : 'Atleast One date is Required.';
      if(res.is_empty){
        // All Required
        group_combos.forEach(element => {
          if(element.type =='combo' && this.form.controls[element.fields.from_date.name] && this.form.controls[element.fields.to_date.name])
          {
            this.form.controls[element.fields.from_date.name].setValidators([Validators.required]);
            this.form.controls[element.fields.to_date.name].setValidators([Validators.required]);
            this.form.controls[element.fields.from_date.name].setErrors({required : true});
            this.form.controls[element.fields.to_date.name].setErrors({required : true});
            this.form.controls[element.fields.from_date.name]['custom_message'] = custom_message;
            //this.form.controls[element.fields.to_date.name]['custom_message'] = custom_message;
          }
          else if(this.form.controls[element.name]) {
            this.form.controls[element.name].setValidators([Validators.required]);
            this.form.controls[element.name].setErrors({required : true});
            this.form.controls[element.name]['custom_message'] = custom_message;
          }
        });
      }
      else {
        // Check For Group Controls any Group have value then clear validation
        group_combos.forEach(element => {
          if(element.type =='combo' && this.form.controls[element.fields.from_date.name] && this.form.controls[element.fields.to_date.name])
          {
            if(element['is_combo_required']){
              this.form.controls[element.fields.from_date.name].setValidators([Validators.required]);
              this.form.controls[element.fields.to_date.name].setValidators([Validators.required]);
              this.form.controls[element.fields.from_date.name].setErrors({required : true});
              this.form.controls[element.fields.to_date.name].setErrors({required : true});
              this.form.controls[element.fields.from_date.name]['custom_message'] = custom_message;
            }else{
              this.form.controls[element.fields.from_date.name].clearValidators();
              this.form.controls[element.fields.to_date.name].clearValidators();
              this.form.controls[element.fields.from_date.name]['custom_message'] = "";
            }
          }
          else if(this.form.controls[element.name]) {
            this.form.controls[element.name].clearValidators();
            this.form.controls[element.name].clearValidators();
          }

        });

        if(this.isDatesAreEmpty(group_combos) && this.anyFieldThatHaveValueAndRequiredDate())
        {
          if(this.form.controls[res.from_date] && this.form.controls[res.to_date])
          {
            this.form.controls[res.from_date].setValue(this.getPreviousYear(),{emitEvent: false});
            this.form.controls[res.to_date].setValue(this.getToday(),{emitEvent: false});
          }
        }
      }
      //Two Years Duration Validation
      group_combos.forEach(element => {
        if(element.type =='combo' && this.form.controls[element.fields.from_date.name] && this.form.controls[element.fields.from_date.name].value && this.form.controls[element.fields.to_date.name] && this.form.controls[element.fields.to_date.name].value)
        {
          this.sixMonthsDurationExceeded = this.validateSixMonthsDuration(this.form.controls[element.fields.from_date.name].value,this.form.controls[element.fields.to_date.name].value);
          let twoyearsDurationExceeded = this.validateTwoYearsDuration(this.form.controls[element.fields.from_date.name].value,this.form.controls[element.fields.to_date.name].value);
          let dateComboCustomMessage = "";
          let dateComboDurationInvalid = false;
          if(element['durationValidationInMonths'] && element['durationValidationInMonths']>0){
            let isDurationInvalid = this.validateDurationInMonths(this.form.controls[element.fields.from_date.name].value,this.form.controls[element.fields.to_date.name].value,element['durationValidationInMonths']);
            if(isDurationInvalid){
              dateComboCustomMessage = `Please select any date range for a ${element['durationValidationInMonths']} month(s) period.`
              dateComboDurationInvalid = true;
            }
          }
          if(twoyearsDurationExceeded && (this.reportName != 'consolidated_billing_report' && this.reportName != 'dos_aging_report' && this.reportName != 'total_adjustment_report')){
            dateComboCustomMessage = `Please select any date range for a 2 years period.`
            dateComboDurationInvalid = true;
          }
          if(dateComboDurationInvalid){
            this.form.controls[element.fields.from_date.name].setValidators([Validators.pattern('false')]);
            this.form.controls[element.fields.to_date.name].setValidators([Validators.pattern('false')]);
            this.form.controls[element.fields.from_date.name].setErrors({pattern : true});
            this.form.controls[element.fields.to_date.name].setErrors({pattern : true});
            this.form.controls[element.fields.from_date.name]['custom_message'] = dateComboCustomMessage;
            this.form.controls[element.fields.to_date.name]['custom_message'] = dateComboCustomMessage;
          }
          //this.form.controls[element.fields.to_date.name]['custom_message'] = custom_message;
        }
        
      });

      group_combos.forEach(element => {
        if(element.type =='combo' && this.form.controls[element.fields.from_date.name] && this.form.controls[element.fields.to_date.name])
        {
          this.form.controls[element.fields.from_date.name].updateValueAndValidity({emitEvent: false});
          this.form.controls[element.fields.to_date.name].updateValueAndValidity({emitEvent: false});
        }
        else if(this.form.controls[element.name]) {
          this.form.controls[element.name].updateValueAndValidity({emitEvent: false});
          this.form.controls[element.name].updateValueAndValidity({emitEvent: false});
        }

      });
  }

  getPreviousYear(){
    var date = this.getToday();
    date.year = date.year-1;
    return date;
  }

  isDatesAreEmpty(group_combos=[]){
    var is_empty = true;

    group_combos.forEach(element => {
    
      if(element.type =='combo' && this.getControlValue(element.fields.from_date.name) && this.getControlValue(element.fields.to_date.name)){
        is_empty = false;
      }
      else if(this.getControlValue(element.name) && this.getControlValue(element.name)) {
        is_empty = false;
      }
      
    });

    return is_empty;
  }

  anyFieldThatHaveValueAndRequiredDate(){
    var fields_date_required = this.selectedOptions.filter(p=>p.any_date_required);
    var have_value = false;
    fields_date_required.forEach(element => {
      if(element.type == 'combo')
      {
        var fields = Object.keys(element.fields);
        if(fields.length==2){
          if(this.getControlValue(element.fields[fields[0]].name) || this.getControlValue(element.fields[fields[1]].name)){
            have_value = true;
          }
        }
      }
      else if(this.getControlValue(element.name) && this.getControlValue(element.name).length>0)
        have_value  = true;
    });

    return have_value;
  }

  checkformIsEmpty(){
    var is_empty = true;
    var from_date = null;
    var to_date = null;
    var options_ = this.selectedOptions.filter(p=>p.type!='multicheckbox' && p.type!='radio');
    options_.forEach(element => {
      if(element.type == 'combo'){
        if(element.name == 'dates'){

          if(from_date  == null && to_date  == null)
          {
            from_date = element.fields.from_date.name;
            to_date = element.fields.to_date.name;
          }

          if(this.getControlValue(element.fields.from_date.name) && this.getControlValue(element.fields.to_date.name)){
            is_empty = false;
          }
        }
        else{
          var fields = Object.keys(element.fields);
          if(fields.length==2){
            if(this.getControlValue(element.fields[fields[0]].name) || this.getControlValue(element.fields[fields[1]].name)){
              is_empty = false;
            }
          }
        } 
      }
      else if(element.type == 'datepicker'){
        if(this.getControlValue(element.name)){
          is_empty = false;
        }
      }
      else{
        if(this.getControlValue(element.name) && this.getControlValue(element.name).length>0){
          is_empty = false;
        }
      }
    });
    return { is_empty:is_empty , from_date:from_date, to_date:to_date };
  }

  getControlValue(name)
  {
    if(this.form.controls[name])
      return this.form.controls[name].value;
    else
      return null;
  }
  bindMultiSelectLastSelectedValue(selectedOptionName=''){
    let lookupSelectedValue = [];
    for(let i=0;i<this.selectedOptions.length;i++){
      if(selectedOptionName && this.selectedOptions[i]['name']!=selectedOptionName){
        continue;
      }
      lookupSelectedValue = [];
      if(this.selectedOptions[i]['api'] && this.selectedOptions[i]['api']['multiple']){
        if(this.form.get(this.selectedOptions[i]['name']) && this.lookupList && this.lookupList[this.selectedOptions[i]['name']] && this.lookupList[this.selectedOptions[i]['name']].length>0){
          let valArr = this.form.get(this.selectedOptions[i]['name']).value;
          if(valArr){
            if(typeof valArr == 'string'){
              valArr = valArr.split(',');
            }
            for(let j=0;j<valArr.length;j++){
              for(let k=0;k<this.lookupList[this.selectedOptions[i]['name']].length;k++){
                let compareVal = '';
                if(typeof valArr[j] == 'string'){
                  compareVal = valArr[j];
                }else if(valArr[j][this.selectedOptions[i]['model']]){
                  compareVal = valArr[j][this.selectedOptions[i]['model']];
                }
                if(compareVal == this.lookupList[this.selectedOptions[i]['name']][k][this.selectedOptions[i]['model']]){
                  lookupSelectedValue.push(this.lookupList[this.selectedOptions[i]['name']][k]);
                  break;
                }
              }
            }
            console.log(lookupSelectedValue)
            this.form.get(this.selectedOptions[i]['name']).setValue(lookupSelectedValue);
          }
        }
      }
    }
  }
  compareWithFn = (item, selected) => {
    if(selected.option_id || selected.id){
      if(item['bindValueModel'] && item[item['bindValueModel']]){
        if((item[item['bindValueModel']] == selected.option_id) || (item[item['bindValueModel']] == selected.id)){
          return true;
        }
      }else if((item.option_id==selected.option_id) || (item.id==selected.id)){
        return true;
      }
    }else if((item['bindValueModel'] && item[item['bindValueModel']] == selected)||((item.option_id==selected) || (item.id==selected) || (item.title && (item.title == selected)))){
      return true;
    }
    return false;
  };
  validateSixMonthsDuration(fromDate,toDate){
    let sixMonthDate = this.calenderService.getNext(fromDate,'d',185);
    const todate: NgbDate = new NgbDate(toDate['year'], toDate['month'], toDate['day']);   
    if(todate.after(sixMonthDate)){
      return true;
    }else{
      return false;
    }
  }
  validateTwoYearsDuration(fromDate,toDate){
    let twoYearsDate = this.calenderService.getNext(fromDate,'d',731);
    const todate: NgbDate = new NgbDate(toDate['year'], toDate['month'], toDate['day']);   
    if(todate.after(twoYearsDate)){
      return true;
    }else{
      return false;
    }
  }
  validateRequiredFieldRule(){
      var requiredFields = this.selectedOptions.filter(p=>p.required);

      requiredFields.forEach(element => {
          if(element.type == 'lookup' && element.api && element.api.multiple){
            if(!this.form.controls[element.name].value || this.form.controls[element.name].value.length == 0){
              this.form.controls[element.name].setValidators([Validators.required]);
              this.form.controls[element.name].setErrors({required : true});
              this.form.controls[element.name]['custom_message'] = element.label + ' is required';
            }
            else{
              this.form.controls[element.name].clearValidators();
            }
          }
          else{
            if(!this.form.controls[element.name].value){
              this.form.controls[element.name].setValidators([Validators.required]);
              this.form.controls[element.name].setErrors({required : true});
              this.form.controls[element.name]['custom_message'] = element.label + ' is required';
            }
            else{
              this.form.controls[element.name].clearValidators();
            }
          }
        })
  }
  getMinDate(){
    return this.ShareData.convertDate(this.form.controls['start_date'].value,true);
  } 
  lookupTagsTooltip(items){
    return items.slice(1).map(item => item.name).join(', ');
  }
  onLabelCheckboxChange(ctrlName, checkboxItem: any){
    this.form.controls[ctrlName].setValue(this.form.controls[ctrlName].value);
    if(ctrlName=='assigned_user_id'){
      if(this.form.value && this.form.value['isAssignUser']){
        this.form.controls[ctrlName].setValue('0');
        this.form.controls[ctrlName].disable();
      }else{
        this.form.controls[ctrlName].reset();
        this.form.controls[ctrlName].enable();
      }
      if(checkboxItem && checkboxItem.ctrlName=="user_status"){
        const selectedAssignFilter = this.selectedOptions.filter(e => e.name == ctrlName);
        if (selectedAssignFilter.length > 0) {
          const selectedItem = selectedAssignFilter[0];
          const userStatusCheckbox = selectedItem.labelCheckBox.find(cb => cb.ctrlName === 'user_status');

          const isInactiveChecked = userStatusCheckbox ? userStatusCheckbox.value : false;
          if (isInactiveChecked) {
            selectedItem.params['referrer'] = 'pms';
            selectedItem.params['all'] = true;
            selectedItem.params['active'] = false;
          } else {
            delete selectedItem.params['referrer'];
            delete selectedItem.params['all'];
            delete selectedItem.params['active'];
          }
          this.getLookupList(selectedItem);
        }
      }
    }
  }
  restrictInput(event: KeyboardEvent, name: string) {
    const inputElement = event.target as HTMLInputElement;
    
    if (name === 'DOB_year') {
      const isNumericKey = /^[0-9]$/.test(event.key); // Check if the key is a number
      const allowedKeys = ['Backspace', 'Delete', 'ArrowLeft', 'ArrowRight', 'Tab']; // Allow these keys for editing
  
      // Prevent typing if the key is not a number or allowed key
      if (!isNumericKey && !allowedKeys.includes(event.key)) {
        event.preventDefault();
      }
  
      // Prevent typing more than 4 digits
      if (inputElement.value.length >= 4 && isNumericKey) {
        event.preventDefault();
      }
    }
  }  
  validateDurationInMonths(fromDate, toDate, months: number) {
    const fromNgbDate = new NgbDate(fromDate.year, fromDate.month, fromDate.day);
    const maxDate = this.addMonths(fromNgbDate, months);
    const toDateNgb = new NgbDate(toDate.year, toDate.month, toDate.day);
    return toDateNgb.after(maxDate);
  }

  private addMonths(ngbDate: NgbDate, months: number): NgbDate {
      let year = ngbDate.year;
      let month = ngbDate.month + months;
      let day = ngbDate.day;

      // Adjust year and month for overflow
      year += Math.floor((month - 1) / 12);
      month = (month - 1) % 12 + 1;

      // Determine the last day of the target month to handle cases like Feb 28/29
      const jsDate = new Date(year, month, 0);
      const lastDayOfMonth = jsDate.getDate();
      day = Math.min(day, lastDayOfMonth);

      return new NgbDate(year, month, day);
  }
}
