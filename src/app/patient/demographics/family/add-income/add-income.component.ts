import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { NgbDateParserFormatter, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ToastrService } from 'ngx-toastr';
import { ShareDataService, UserService } from 'src/app/shared';
import { convertDate } from 'src/app/shared/common/common-lib';

@Component({
  selector: 'app-add-income',
  templateUrl: './add-income.component.html',
  styleUrls: ['./add-income.component.css']
})
export class AddIncomeComponent implements OnInit {


  @Input('pid') pid:any = null;
  @Input('popupSettings') popupSettings:any = {view:'popup', incomeFormObj:null,income:null,model:null};
  @Input('PeriodsList') PeriodsList:any = [];
  @Input('FamilyIncomeList') FamilyIncomeList:any = [];
  @Input('SourceVerificationList') SourceVerificationList:any = [];
  @Input('FamilyMembersList') FamilyMembersList:any = [];
  @Output('addIncomeUpdated') addIncomeUpdated = new EventEmitter<any>();
  @Input('incomeFormObj') incomeFormObj:any = null;
  @Input('income') income:any = null;

  @Output('grossIncomeToggled') grossIncomeToggled = new EventEmitter<any>();
  currentPracticeID;

  constructor(
    private formBuilder: FormBuilder , 
    private toastr: ToastrService ,
    private shareData : ShareDataService,
    private dateParser : NgbDateParserFormatter,
    private userService : UserService,
    private modalService: NgbModal,
  ) { }

  formSubmitted = false;
  customPatterns = { '0': { pattern: new RegExp('-|[0-9]') }, '9': { pattern: new RegExp('[0-9]') }, };
  incomeTitle = 'Income';
  isEdit=false;
  nullVal = null;;
  addUpdateIncomeFlag : boolean = false;
  incomeDetailForm = this.formBuilder.group({
    apply_slidingscale:[false , []],
    gross_income:[true , []],
    has_system_data:[true , []],
    verification_date  : [null , []],
    verification_source : ['' , []],
    annual_total : ['' , []],
    annual_total_value : ['',[]],
    family_size: ['' , []],
    poverty_level_amount: ['' , []],
    poverty_percent: ['' , []],
    percent_pay: ['' , []],
    verified:[false , []],
    all_scales:['',[]]
  });

  get formDetail(){
    return this.incomeDetailForm.controls;
  }

  incomeForm = this.formBuilder.group({
    id : ['',[]],
    patient_family_id : [null,[]],
    pid : [this.pid,[]],
    period : ['',[Validators.required]],
    income : ['',[Validators.required]],
    family_members_count : ['',],
    effective_from : [null,[Validators.required]],
    effective_to : [null,[]],
    employer: ['',[]],
  });

  get form(){
    return this.incomeForm.controls;
  }

  ngOnInit() {

    this.initialization();
  }

  initialization(){
    this.currentPracticeID = localStorage.getItem('current_practice_id');
    if(this.incomeFormObj){
      this.incomeDetailForm.patchValue(this.incomeFormObj);

      if(this.incomeFormObj.verification_date){
        this.formDetail.verification_date.setValue(this.shareData.convertDate(this.incomeFormObj.verification_date,true));
      }else{
        this.formDetail.verification_date.setValue(null);
      }
    }
      

    this.onToggleChange(true);
    if(this.income){
      this.addUpdateIncomeFlag = false;
      this.onChangeAddUpdateIncome({target:{checked:false}});
      this.incomeForm.get('patient_family_id').disable();
      this.isEdit=true;
      this.incomeForm.patchValue(this.income);
    }else{
      this.incomeForm.get('patient_family_id').enable();
      this.incomeForm.reset();
      this.isEdit=false;
    }
    this.form.pid.setValue(this.pid);
    // if(this.form.patient_family_id.value && this.FamilyMembersList.filter(p=>p.patient_family_id==this.form.patient_family_id.value).length>0){
    //   this.form.patient_family_id.setValue(this.FamilyMembersList.filter(p=>p.patient_family_id==this.form.patient_family_id.value)[0])
    // }
       

  }

 ngOnChanges(changes){
      if(changes && (changes.income || changes.incomeFormObj)){
        this.initialization();
      }
 }

  saveIncome(){

    this.formSubmitted = true;
    if(this.incomeForm.valid || this.incomeForm.disabled){
      this.formSubmitted = false;
      var incomeObj =  this.beforeSave();
      // if(incomeObj == -1){
      //   return;
      // }
      this.shareData.showHideLoader('show');
      this.userService.saveFamilyIncome(incomeObj).subscribe(res=>{
          var response = res['response'];
          this.shareData.showHideLoader('hide');
          if(response.code==0){
            this.toastr.success(response.msg);
            this.addIncomeUpdated.emit(true);
            this.incomeForm.reset();
            this.form.pid.setValue(this.pid);
            if(this.isEdit && this.popupSettings.model){
              this.popupSettings.model.close();
            }
          }
          else{
            this.toastr.error(response.msg);
          }
      },err=>{
        this.toastr.error(err.message);
        this.shareData.showHideLoader('hide');
      });

    }
  }

  beforeSave(){
    var incomeObj = Object.assign({},this.incomeForm.getRawValue());
    var incomeObjDetail = Object.assign({},this.incomeDetailForm.getRawValue());

      if(incomeObj.effective_from){
        incomeObj.effective_from = this.dateParser.format(incomeObj.effective_from);
        incomeObj.effective_from = convertDate(incomeObj.effective_from);
      }

      if(incomeObj.effective_to){
        incomeObj.effective_to = this.dateParser.format(incomeObj.effective_to);
        incomeObj.effective_to = convertDate(incomeObj.effective_to);
      }
      else{
        incomeObj.effective_to = '';
      }

      if(incomeObjDetail.verification_date){
        incomeObjDetail.verification_date = this.dateParser.format(incomeObjDetail.verification_date);
        incomeObjDetail.verification_date = convertDate(incomeObjDetail.verification_date);
      }
      else{
        incomeObjDetail.verification_date = '';
      }

      if(!incomeObj.patient_family_id){
        incomeObj.patient_family_id = 0;
      }

      if(!incomeObj.employer){
        incomeObj.employer = '';
      }

      if(!incomeObj.family_members_count){
        incomeObj.family_members_count = '';
      }
      
      var family_income = [];
      if(this.isEdit){
        // exclude current old row.
        family_income  = this.FamilyIncomeList.filter(p=>(p.id && p.id!=incomeObj.id));
        family_income.push(incomeObj);
      }
      else{
        family_income.push(incomeObj);
        // add all rows and then save.
        family_income.push(...this.FamilyIncomeList.filter(p=>p.id));
      }
      
      // if(this.incomeForm.status == 'DISABLED'){
      //   let list = this.FamilyIncomeList.filter(inc=>inc.status);
      //   if(list && list.length>0){
      //     family_income.push(list[0]);
      //   }else{
      //     this.toastr.error("Atleast one income details are required");
      //     return -1;
      //   }
      // }else{
      //   // family_income.push(incomeObj);
      
      // }

      
     

     var objToSave = {
        "family_income": family_income,
        "gross_income": incomeObjDetail.gross_income,
        "apply_slidingscale": incomeObjDetail.apply_slidingscale,
        "verification_date": incomeObjDetail.verification_date,
        "verification_source": incomeObjDetail.verification_source,
        "has_system_data": incomeObjDetail.has_system_data
    }


    // if(incomeObjDetail.gross_income){
    //   objToSave.family_income.push(incomeObj);
    // }

    return objToSave;

  }

  getToday(){
    var d = new Date();
    var newDate  = d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate();
    return this.dateParser.parse(newDate);
  }
  onDateSelect(date){
    // console.log('On Selectinbg Date:',this.dateParser.format(date));
  }

  get FullYear(){
    return new Date().getFullYear();
  }

  onToggleChange(event){

    this.resetForm();
    if(this.formDetail.gross_income.value){
      this.form.family_members_count.setValidators([Validators.required]);
      this.form.family_members_count.setErrors({required : true});

      if(this.currentPracticeID!='165'){
        this.incomeForm.get('income').setValidators([Validators.required,Validators.min(5)]);
        this.incomeForm.get('income').setErrors({required:true});
      }
      

      this.form.patient_family_id.clearValidators();
      this.incomeTitle = 'Total Income';
      this.form.patient_family_id.setValue(null);
    }
    else{
      if(this.currentPracticeID!='165'){
        this.incomeForm.get('income').setValidators([Validators.required]);
        this.incomeForm.get('income').setErrors({required:true});
      }
      

      this.form.patient_family_id.setValidators([Validators.required]);
      this.form.patient_family_id.setErrors({required : true});
      this.form.family_members_count.clearValidators();
      this.incomeTitle = 'Income';
    }
    if(this.currentPracticeID!='165'){
      this.incomeForm.get('income').updateValueAndValidity();
    }
    
    this.form.family_members_count.updateValueAndValidity();
    this.form.patient_family_id.updateValueAndValidity();
    this.grossIncomeToggled.emit(this.formDetail.gross_income.value)

  }
  compareFamilyMember = (item, selected) => {
    if(selected && selected == item){
      return true;
    }
  }
  resetForm(){
    this.formSubmitted = false;
    if(this.incomeForm.status!='DISABLED'){
      this.incomeForm.get('patient_family_id').enable();
    }
    this.incomeForm.reset();
    this.isEdit=false;
    this.form.pid.setValue(this.pid);
    // this.income = null;
  }
  onChangeAddUpdateIncome(evt){
    console.log(evt.target.checked);
    if(evt && evt.target.checked){
      this.resetForm();
      this.incomeForm.disable();
    }else{
      this.incomeForm.enable();
    }
  }
}
