import { Component, OnInit, Input, ViewChild, SimpleChanges, SimpleChange, OnChanges, Output, EventEmitter } from '@angular/core';
import { Observable, Subject, merge } from 'rxjs';
import { debounceTime, distinctUntilChanged, map, filter } from 'rxjs/operators';
import { FormGroup, FormControl, Validators } from '@angular/forms';
import {NgbTypeahead} from '@ng-bootstrap/ng-bootstrap';
import { CommonService } from '../../../services';
import { ReturnStatement } from '@angular/compiler';
import { query } from '@angular/core/src/render3/query';

@Component({
  selector: 'app-speciality-lookup',
  templateUrl: './speciality-lookup.component.html',
  styleUrls: ['./speciality-lookup.component.css']
})
export class SpecialityLookupComponent implements OnInit, OnChanges {
  @Input ('speciality') spe:any = '';
  @Input ('bindSpValue') bindSpValue:any = 'id';
  @Input('userId') user_id:any = null;
  @Input ('form') form:FormGroup;
  @Input('submitted') formSubmitted:boolean = false;
  @Input ('inputFormControl') inputFormControl:FormControl;
  @Input ('is_billing_provider_individual') is_billing_provider_individual = "1";
  @Output('specialtyUpdated') specialtyUpdated = new EventEmitter<any>();

  list:any = [];
  isGlobal:boolean = true;
  specialityModel:any;
  speControl:FormControl;
  results:any = [];
  showSpecialityList:boolean = false;
  selectedItem:any = {title:'',id:''};
  selectAction:boolean = false;
  constructor(
    public CommonService: CommonService
  ) { }
  ngOnInit() { 
    this.speControl = new FormControl(null,this.inputFormControl.validator);
    let originalVal = this.inputFormControl.value;
    if(originalVal && originalVal!=''){
      this.speControl.setValue(originalVal);
    }
    if(this.user_id && typeof this.user_id == 'object'){
      Object.keys(this.user_id).forEach(key=>{
        if(key == 'id'){
          this.user_id = this.user_id['id'];
        }

      })
    }
    if(this.user_id && this.user_id != ''){
      this.loadUserSpecialities();
    }else if(this.user_id == ''){
      this.list = [];
    }else{
      this.loadAllSpecialities();
    }
    if(this.spe != 'global'){
      this.isGlobal = false;
    }else{
      this.isGlobal = true;
    }
    this.inputFormControl.valueChanges.subscribe(value=>{
      if(!value){
        this.speControl.reset();
      }
    })
  }
  ngOnChanges(changes: SimpleChanges) {
    if(!this.isGlobal){
      if(changes.spe){
        const speciality: SimpleChange = changes.spe;
        if(this.speControl && !this.isGlobal){
          if(speciality.currentValue==""){
            this.speControl.setValue(null);

          }else{

            /******* New Check if BindValue=id */
            let originalVal = this.inputFormControl.value;
            if(originalVal==''){
              this.speControl.setValue(null);

            }else{
              this.speControl.setValue(originalVal);

            }
            /************************************/
          }
        }
      }
      if(changes.formSubmitted){
        const formSubmitted: SimpleChange = changes.formSubmitted;
        this.formSubmitted = formSubmitted.currentValue;
      }
      if(changes.user_id){
        const user_id: SimpleChange = changes.user_id;
        this.user_id =  (user_id.currentValue && user_id.currentValue.id)?user_id.currentValue.id : user_id.currentValue;
        if(this.user_id && typeof this.user_id == 'object'){
          Object.keys(this.user_id).forEach(key=>{
            if(key == 'id'){
              this.user_id = this.user_id['id'];
            }

          })
        }
        
        if(this.user_id && this.user_id != ''){
          this.loadUserSpecialities();
        }else if(this.user_id==''){
          this.list = [];
        }else{
          this.loadAllSpecialities();
        }
      }
      if(changes['is_billing_provider_individual']){
        let is_billing_provider_individual = changes['is_billing_provider_individual'].currentValue;
        if(is_billing_provider_individual == '1'){
          if(this.user_id){
            this.loadUserSpecialities();
          }
        }else if(is_billing_provider_individual == '0'){
            this.loadAllSpecialities();
        }
      }
    }
  }
  getSpecialitiesList(event){
    var currSpecID = this.inputFormControl.value;
    if(event && event.length>0){
      let specialityFound = false;
      for(let i=0;i<event.length;i++){
        if(event[i].id==currSpecID){
          specialityFound = true;
          break;
        }
      }
      if(specialityFound==false){
        this.clearLookupSearch();
      }
    }else{
      this.clearLookupSearch();
    }
    this.loadUserSpecialities();
    this.specialtyUpdated.emit();
  }
  loadUserSpecialities(){
    let data = {
      params:{
        user_id:this.user_id,
        list:'true'  
      }
    }
    
    this.CommonService.getUserSpecialities(data).subscribe(res=>{
      var response = res['response'];
      if(response.code==0){
        //This check is to make sure user specialities will bind only
        //in case of individual without this check. All User specialities override
        //with user specialities.
        if(this.is_billing_provider_individual == "1"){
          this.list = response.data || [];
        
          if(this.list.length>0){
            if(this.list[0].specialty_title){
              this.formatSpecialtyList(this.list);
            }
          }
        }
       
        // debugger
        // if(this.speControl.value){
        //   let specialtyFound : boolean = false;
        //   for(let i=0;i<this.list.length;i++){
        //     if(this.list[i][this.bindSpValue]==this.speControl.value){
        //       specialtyFound = true;
        //       break;
        //     }
        //   }
        //   debugger
        //   if(!specialtyFound){
        //     this.speControl.reset();
        //     this.inputFormControl.reset();
        //   }

        // }
        

      }
    },err=>{});
  }
  loadAllSpecialities(){
    let queryParams = {
      // cache:true
    }
    this.CommonService.getAllSpecialities({params:queryParams}).subscribe(res=>{
      var response = res['response'];
      if(response.code==0){
        this.list = response.data || [];
       if(this.list[0].specialty_title){
          this.formatSpecialtyList(this.list);
        }
      }
    },err=>{});
  }
  onFocusOutInput(e,el){
    setTimeout(() => {
        let val = this.speControl.value;
        if((typeof val == 'string' || typeof val == 'undefined') && this.speControl.dirty){
          this.speControl.reset();
          this.inputFormControl.reset();
        }
    }, 200); 
  }
  clearLookupSearch(){
    if(this.inputFormControl && this.inputFormControl.value){
      this.inputFormControl.reset();
    }
    this.speControl.reset();
  }


  /**********************************************************
   * 
   * Typeahead replaced with NG-Select
   * 
   *********************************************************/
  customSpecialtySearchFn(term: string, item) {
    term = term.toLowerCase();
    if(item.title){
      return item.title.toLowerCase().indexOf(term) > -1 || item.taxonomy_code.toLowerCase().indexOf(term)>-1;

    }else if(item.specialty_title){
      return item.specialty_title.toLowerCase().indexOf(term) > -1 || item.taxonomy_code.toLowerCase().indexOf(term)>-1;

    }
  }
  onChangeSpecialty(evt){
    let id = null,title = "";
    if(evt && evt.id){
      id = evt.id;
      title = evt.title

    }else if(evt && evt.specialty_id){
      id = evt.specialty_id;
      title = evt.specialty_title;
    }
    this.inputFormControl.setValue(id);
  }
  formatSpecialtyList(list){
    for(let i=0;i<list.length;i++ ){
     if(!list[i]['id']){
      list[i]['id'] = list[i]['specialty_id'];
      list[i]['title'] = list[i]['specialty_title'];
      list[i]['taxonomy_code'] = list[i]['taxonomy_code'];
     }
    }
  }
}
