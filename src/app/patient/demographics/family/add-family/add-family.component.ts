import { Component, EventEmitter, Input, OnDestroy, OnInit, Output } from '@angular/core';
import { e } from '@angular/core/src/render3';
import { FormBuilder, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { NgbDateParserFormatter, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ToastrService } from 'ngx-toastr';
import { map } from 'rxjs/operators';
import { CommonService, groupValidator, NoWhitespaceValidator, PatientService, SettingService, ShareDataService, UserService } from 'src/app/shared';
import { convertDate } from 'src/app/shared/common/common-lib';
import { Demographics } from 'src/app/shared/models/demographics';

@Component({
  selector: 'app-add-family',
  templateUrl: './add-family.component.html',
  styleUrls: ['./add-family.component.css']
})
export class AddFamilyComponent implements OnInit,OnDestroy {

  constructor(
    private router: Router , 
    private commonService : CommonService , 
    private formBuilder: FormBuilder , 
    private patientService : PatientService , 
    private toastr: ToastrService ,
    private modalService: NgbModal , 
    private dateParser : NgbDateParserFormatter,
    private shareData : ShareDataService,
    private settingService : SettingService,
    private userService : UserService,
  ) { }

  formSubmitted = false;
  demographicsForm={};
  demographicsObj : Demographics = {} as any;
  addressPatterns = {'L': { pattern: new RegExp('\[a-zA-Z|\\d|\\s\]')}};
  current_pid="";
  languageOriginalList = [];
  languageFilteredList = [];
  languageValSubscription;

  @Input('popupSettings') popupSettings:any = {view:'popup'};
  @Output('onFamilySaved') onFamilySaved = new EventEmitter<any>();
  
  demoForm = this.formBuilder.group({
    id:['' , []],
    unregister_family_id:['' , []],
    pid:['' , []],
    title  : ['' , []],
    fname  : ['' , [Validators.required,NoWhitespaceValidator()]],
    mname : ['' , []],
    lname : ['' , [Validators.required,NoWhitespaceValidator()]],
    suffix : ['' , []],
    sex : ['' , [Validators.required]],
    family_relation : ['' , [Validators.required]],
    DOB : [null , [Validators.required ]],
    language: [null , []],
    language_title: ['' , []],
    street:['' , [Validators.required]],
    street2:['' , []],
    city:['' , [Validators.required]],
    state:[null , [Validators.required]],
    country : ['USA',[]],
    sex_assigned_at_birth : ['',[]],
    postal_code : ['' ,{
      validators: Validators.required,
      updateOn: 'blur'
   }],
    phone_biz_ext:['',[]],
    fax:['',[]],
    email:['',[Validators.email]],
    phoneNumbers:this.formBuilder.group({
      phone_home: [''],
      phone_biz: [''],
      phone_cell: [''],
    },{validator: groupValidator}),
  });

  get form(){
    return this.demoForm.controls;
  }
  

  ngOnInit() {

    this.getLanguageUtility();
    this.getFamilyRelations();
    this.current_pid = this.popupSettings.pid;
    if(this.popupSettings.is_registered && !this.popupSettings.is_edit){
      var paramObj = {
        params : {
         pid : this.popupSettings.patient.pid
        }
      }
      this.getDemographicsData(paramObj);
    }
    else if(this.popupSettings.is_edit){
      this.fillForm();
    }
    this.subscribeLanguageValue();
  }
  ngOnDestroy(){
    if(this.languageValSubscription) {
      this.languageValSubscription.unsubscribe();
    }
  }
  getDemographicsData(params){
    this.shareData.showHideLoader('show');
    this.patientService.getDemographicsData(params).pipe(map(res=>{
      var obj = res['response']['data']['demographics']['patient'];
      return res;
    })).subscribe(res=>{
      var response = res['response'];
      
      if(response.code == 0){
        this.shareData.showHideLoader('hide');
        if(response.data){
          this.demographicsObj = response.data.demographics.patient;
          if(this.demographicsObj.language==""){
            this.demographicsObj.language = null;
          }

          var phone_obj = {
            phone_home : this.demographicsObj.phone_home,
            phone_biz : this.demographicsObj.phone_biz,
            phone_cell : this.demographicsObj.phone_cell,
          }

          if(this.demographicsObj.sex){
            this.demographicsObj.sex = this.demographicsObj.sex.charAt(0).toUpperCase() + this.demographicsObj.sex.slice(1);
          }
          this.onChangeGender(this.demographicsObj.sex);
          this.demoForm.patchValue(this.demographicsObj);
          this.form.phoneNumbers.patchValue(phone_obj);
          this.form.DOB.patchValue(this.dateParser.parse(this.demographicsObj.DOB));

          this.demoForm.disable();
          this.form.email.enable();
          this.form.family_relation.enable();
        }
      }else if(response.code==1){
        this.toastr.info(response.msg);


      }
      else if(response.code==-1){
        this.toastr.error(response.msg);
      }

    },err=>{
      this.shareData.showHideLoader('hide');
      this.toastr.error(err.message);

    });
  }

  saveDemographics(){
    this.formSubmitted = true;
    console.log('Demo Form:',this.demoForm);
    if(!this.demoForm.valid){
    }else{
        var obj = Object.assign({},this.demoForm.getRawValue());
        this.shareData.showHideLoader('show');

        if(this.popupSettings.is_registered){
          var params = {
            data:{
              family_pid: this.popupSettings.patient.pid,
              family_relation:obj.family_relation,
              email:obj.email
            }
          }
  
          this.userService.savePatientRelations(params,this.current_pid).subscribe(res=>{
            var response = res['response'];
            this.shareData.showHideLoader('hide');
            if(response.code==0){
                this.onFamilySaved.emit(true);
                this.toastr.success(response.msg)
            }
            else{
              this.toastr.error(response.msg);
            }
          },err=>{
                this.shareData.showHideLoader('hide');
                this.toastr.error(err.message);
          });
        }
        else{
          this.saveUnregisterFamily(obj);
        }
    }
  }

  saveUnregisterFamily(obj){
    obj.mode = obj.id ? "edit" : "add";
    obj.DOB = this.dateParser.format(obj.DOB);
    obj.DOB = convertDate(obj.DOB);
    obj['phone_home'] = obj.phoneNumbers['phone_home']?obj.phoneNumbers['phone_home'] :'';
    obj['phone_biz'] = obj.phoneNumbers['phone_biz']?obj.phoneNumbers['phone_biz'] :'';
    obj['phone_cell'] = obj.phoneNumbers['phone_cell']?obj.phoneNumbers['phone_cell'] :'';
    if(obj['sex']){
      obj['sex'] = obj['sex'].toLowerCase();
      obj['gender'] = obj['sex'];
    }

    this.userService.saveUnregisterFamily(obj,this.current_pid).subscribe(res=>{
      var response = res['response'];
      this.shareData.showHideLoader('hide');
      if(response.code==0){
          this.onFamilySaved.emit(true);
          this.toastr.success(response.msg)
      }
      else{
        this.toastr.error(response.msg);
      }
    },err=>{
          this.shareData.showHideLoader('hide');
          this.toastr.error(err.message);
    });
  }

  getToday(){
    var d = new Date();
    var newDate  = d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate();
    return this.dateParser.parse(newDate);
  }
  onDateSelect(date){
    // console.log('On Selectinbg Date:',this.dateParser.format(date));
  }

  onChangeGender(evt){
    if(evt && evt.toLowerCase() == 'unknown'){
      this.form.sex_assigned_at_birth.setValidators([Validators.required]);
      this.form.sex_assigned_at_birth.setErrors({required : true});
    }else{
      this.form.sex_assigned_at_birth.clearValidators();
    }
    this.form.sex_assigned_at_birth.updateValueAndValidity();
  }

  fillForm(){
    var patient =  this.popupSettings.patient;
    if(patient.language==""){
      patient.language = null;
    }

    var phone_obj = {
      phone_home : patient.phone_home,
      phone_biz :  patient.phone_biz,
      phone_cell : patient.phone_cell,
    }

    if(patient.sex){
      patient.sex = patient.sex.charAt(0).toUpperCase() + patient.sex.slice(1);
    }
    this.onChangeGender(patient.sex);
    this.demoForm.patchValue(patient);
    this.form.phoneNumbers.patchValue(phone_obj);
    this.form.DOB.patchValue(this.dateParser.parse(patient.DOB));
  }

  getFamilyRelations(){
    var paramObj = {params : {cache : true}};
    this.userService.getFamilyRelations(paramObj).subscribe(res=>{
      var response = res['response'];
      if(response.code==0){
        this.demographicsForm['relations']= response.data;
      }else{
        this.toastr.error(response.msg);

      }
    },err=>{
      this.toastr.error(err.message);
    });
  }

  getLanguageUtility(){
    var paramsObj = { params : {cache : true,is_ipms : true}};
    this.settingService.getLanguageUtilities(paramsObj).subscribe(res=>{
      var response = res['response'];
      if(response.code==0){
        this.languageOriginalList = response.data;
        this.languageFilteredList = [...this.languageOriginalList];
        //do this to filter Language Lookup data on first load
        this.form.language.setValue(this.form.language.value);
      }else{
      this.toastr.error(response.msg);

      }
    },err=>{
      this.toastr.error(err.message);
    });
  }
subscribeLanguageValue(){
    this.languageValSubscription = this.form.language.valueChanges.subscribe(
      value => {
        this.languageFilteredList = this.languageOriginalList.filter(
          obj => (obj.active == '1') || (obj.active == '0' && obj.id == value)
        );
      }
    );
  }
}
