import { Component, EventEmitter, Input, OnDestroy, OnInit, Output } from '@angular/core';
import { FormArray, FormBuilder, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { NgbDateParserFormatter, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ToastrService } from 'ngx-toastr';
import { api_params, SettingService, ShareDataService } from 'src/app/shared';
import { convertDate } from 'src/app/shared/common/common-lib';
import { alphaNumericSpaceMask, alphaNumericWithUnderscoreHiphenMask, claimIndicatorMask, numericMask, numericWithUnderscoreHiphenMask } from 'src/app/shared/masks/masks';

@Component({
  selector: 'app-add-list-option',
  templateUrl: './add-list-option.component.html',
  styleUrls: ['./add-list-option.component.css']
})
export class AddListOptionComponent implements OnInit,OnDestroy {
  list_id = '';
  list_id_title = '';
  public numericRegexPattern;
  public alphaNumRegexPattern;
  public claimIndicatorRegexPattern;
  public titleRegExpression = alphaNumericSpaceMask();
  constructor(
    private settingService : SettingService,
    private shareData : ShareDataService,
    private toasterService : ToastrService,
    private fb : FormBuilder,
    private router : Router,
    private modalService : NgbModal,
    private route : ActivatedRoute,
    private dateParser : NgbDateParserFormatter
  ) { }

  ngOnInit() {
    this.modeParamSubscription = this.route.queryParamMap.subscribe(p=>{ 
      this.list_id = p.get('id');     
      this.list_id_title = p.get('id').replace(/_/g, ' ');
      if(this.list_id == 'claim_indicators'){
        this.claimIndicatorRegexPattern = claimIndicatorMask();
      }     
    })
    this.initForm();
  }
  ngOnDestroy(): void {
    if(this.modeParamSubscription){
      this.modeParamSubscription.unsubscribe();
    }
    this.shareData.setLocalData('list_id',this.list_id);
  }
  formSubmitted : boolean = false;
  modeParamSubscription;
  strOptionIds = ['claim_indicators','claim_insurance_types','claim_relationships','country','ethnicity','gender_identity','insurance_plan_categories','insurance_plan_sub_categories',
                  'language','marital','patient_occupation','patient_education',,'suffix','race','refsource','residential_status','sex','sexual_orientation','titles'];
  intgerOptionIds = ['claim_status','copay_types','financial_class','msp_types','pos_code','type_of_bill','type_of_service','location_group','location_sub_group'];
  @Input('view') view = 'template';
  listOptionForm;

  initForm(){
    this.listOptionForm = this.fb.group({
      listOptions : this.fb.array([
        this.fb.group({
          id : ['',[]],
          list_id : [this.list_id,[Validators.required]],
          list_id_title : [this.list_id_title,[Validators.required]],
          option_id : ['',this.setValidation()],
          title : ['',[Validators.required]],
          practice_id : [localStorage.getItem('current_practice_id'),[]],
          effective_start_date : [null,[]],
          effective_end_date : [null,[]],
        })
      ])
    });
  }
  
  private get ListOptionControlsArr(): FormArray {
    return this.listOptionForm.get('listOptions') as FormArray;
  };
  addListOptionControlWraper(){
    let listOptFg =  this.fb.group({
      id : ['',[]],
      list_id : [this.list_id,[Validators.required]],
      list_id_title : [this.list_id_title,[Validators.required]],
      option_id : ['',this.setValidation()],
      title : ['',[Validators.required]],
      practice_id : [localStorage.getItem('current_practice_id'),[]],
      effective_start_date : [null,[]],
      effective_end_date : [null,[]],
    });
    this.ListOptionControlsArr.push(listOptFg);
  }
  removeListOptionControl(index: number = 0) {
    this.ListOptionControlsArr.removeAt(index);
  }
  closeListOption(){
    this.router.navigate(['/setting/file-maintainance/list-options']);    
  }
  listOptionsArray = {data:[]};
  saveListOption(){
    this.formSubmitted = true;
    this.checkUniqueValues();
    if(this.listOptionForm.valid){
      let data = this.ListOptionControlsArr.value.map(obj => Object.assign({}, obj));
      this.beforeSave(data);
      this.listOptionsArray['data'] = data;
      this.shareData.showHideLoader('show');
      this.settingService.saveListOptions(this.listOptionsArray).subscribe(res=>{
        this.shareData.showHideLoader('hide');
        let response = res['response'];
        if(response.code == 0){
          this.toasterService.success(response.msg);
          this.resetCache();
          if(this.view == 'template'){
            this.router.navigate(['/setting/file-maintainance/list-options']);
          }
        }else if(response.code == -1){
          this.showAlreadyExistError(response.data);
        }
        else {
          this.toasterService.error(response.msg);
        }
      },err=>{
        this.shareData.showHideLoader('hide');
        this.toasterService.error(err.error?err.error.message : err.message);
      });
    }
  }
  beforeSave(data){
    for(let i=0; i<data.length;i++){
      if(data[i].effective_start_date){
        data[i].effective_start_date = this.dateParser.format(data[i].effective_start_date);
        data[i].effective_start_date = convertDate(data[i].effective_start_date);
      }else{
        data[i].effective_start_date = "";
      }
      if(data[i].effective_end_date){
        data[i].effective_end_date = this.dateParser.format(data[i].effective_end_date);
        data[i].effective_end_date = convertDate(data[i].effective_end_date);
      }else{
        data[i].effective_end_date = "";
      }
    }
  }
  deleteListOption(popupRef,index){
    this.modalService.open(popupRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false}).result.then(res=>{
      if(res=='delete'){
        this.ListOptionControlsArr.removeAt(index);
      }
    });
  }
  resetCache(){
    for (let key in api_params){
      const value = api_params[key];
      if(value.includes(this.list_id)){
        console.log('result: ' + key);
        this.shareData.resetServiceCache(value,true);
        break;
      }
     }
  }
  setValidation(){
    let validators = [Validators.required];
    if(this.intgerOptionIds.indexOf(this.list_id)>=0){
      if(this.list_id == 'pos_code'){
        this.numericRegexPattern = numericMask();
        validators.push(Validators.maxLength(2));
        validators.push(Validators.minLength(2));
      }else{
        this.numericRegexPattern = numericWithUnderscoreHiphenMask();
        validators.push(Validators.maxLength(11));
      }
      return validators;
    }else if(this.strOptionIds.indexOf(this.list_id)>=0){
      this.alphaNumRegexPattern = alphaNumericWithUnderscoreHiphenMask();
      validators.push(Validators.maxLength(150));
      return validators;
    }
  }
  checkUniqueValues(){
    let uniqueOptionIds = [];
    let uniqueTitless = [];
    this.ListOptionControlsArr.controls.forEach((element,i) => {
      var optionIdExist = uniqueOptionIds.find(val=>val==element["controls"].option_id.value);
      if(optionIdExist)
          element["controls"].option_id.setErrors({unique:true});
      else
        uniqueOptionIds.push(element["controls"].option_id.value);

      var titleExist = uniqueTitless.find(val=>val==element["controls"].title.value);
      if(titleExist)
          element["controls"].title.setErrors({unique:true});
      else
          uniqueTitless.push(element["controls"].title.value);
    });
  }
  showAlreadyExistError(data){
    for(let i=0;i<data.length;i++){
      let option_id = data[i].option_id;
      let title = data[i].title;
      this.ListOptionControlsArr.controls.forEach(element => {
        if(title.toLowerCase() == element["controls"].title.value.toLowerCase())
            element["controls"].title.setErrors({alreadyExists:true});
       
        if(option_id.toLowerCase() == element["controls"].option_id.value.toLowerCase())
            element["controls"].option_id.setErrors({alreadyExists:true});
      });
    }
  }
}


