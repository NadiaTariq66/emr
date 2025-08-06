import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { FormArray, FormBuilder, Validators } from '@angular/forms';
import { NgbDateParserFormatter, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ToastrService } from 'ngx-toastr';
import { PatientService, ShareDataService, UserService } from 'src/app/shared';

@Component({
  selector: 'app-income-listing',
  templateUrl: './income-listing.component.html',
  styleUrls: ['./income-listing.component.css']
})
export class IncomeListingComponent implements OnInit {

  constructor(
    private formBuilder: FormBuilder , 
    private toastr: ToastrService ,
    private shareData : ShareDataService,
    private dateParser : NgbDateParserFormatter,
    private userService : UserService,
    private modalService: NgbModal,
  ) { }
  
  @Input('pid') pid = '';
  @Input('popupSettings') popupSettings:any = {view:'popup'};
  @Output('incomeUpdated') incomeUpdated = new EventEmitter<any>();
  @ViewChild('IncomePopup') IncomePopup;
  
  SourceVerificationList = [];
  PeriodsList = [];
  FamilyMembersList = [];
  FamilyIncomeList = [];
  familyIncomeData = [];
  IncomeTitle = 'Add';
  incomeFormObj = null;
  income = null;
  incomeCollapsible : Array<any> = [false];

  incomeForm = this.formBuilder.group({
    apply_slidingscale:[false , []],
    gross_income:[true , []],
    has_system_data  : [true , []],
    verification_date  : ['' , []],
    verification_source : ['' , []],
    annual_total : ['' , []],
    annual_total_value : ['',[]],
    family_size: ['' , []],
    poverty_level_amount: ['' , []],
    poverty_percent: ['' , []],
    percent_pay: ['' , []],
    verified: [false , []],
    all_scales : ['',[]]
  });

  get form(){
    return this.incomeForm.controls;
  }


  ngOnInit() {

    this.getFamilyIncomeMeta();
    this.searchFamilyIncomeList();
  }

  searchFamilyIncomeList(){

    let paramObj = {
      params : {
        pid : this.pid,
      }
    }

    this.shareData.showHideLoader('show');
    this.familyIncomeData = [];
    this.userService.getFamilyIncome(paramObj).subscribe(res=>{
      this.shareData.showHideLoader('hide');
      var response = res['response'];
      this.FamilyIncomeList = [];
      this.FamilyMembersList = [];
      if(response.code==0){
        if(response.data){
          response = res['response']['data'];
          this.familyIncomeData = Object.assign({},response);  
          this.form.apply_slidingscale.patchValue(response.apply_slidingscale);
          this.form.gross_income.patchValue(response.gross_income);
          this.form.has_system_data.patchValue(response.has_system_data);
          this.form.verification_date.patchValue(response.verification_date);
          this.form.verification_source.patchValue(response.verification_source);
          this.form.annual_total.patchValue(response.annual_total);
          this.form.annual_total_value.patchValue(response.annual_total_value);
          this.form.family_size.patchValue(response.family_size);
          this.form.poverty_level_amount.patchValue( response.poverty_guideline ? response.poverty_guideline.total_amount : 0.00);
          this.form.poverty_percent.patchValue(response.poverty_percent);
          this.form.percent_pay.patchValue(response.percent_pay);
          this.form.verified.patchValue(response.verified);
          this.form.all_scales.patchValue(response.all_scales);
          this.assignIncomeList()
          this.incomeFormObj = Object.assign({},this.incomeForm.getRawValue());

        }
      }else if(response.code==-1){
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

  getFamilyIncomeMeta(){
    var paramsObj = {params : {'cache' : true}};
    this.userService.getFamilyIncomeMeta(paramsObj).subscribe(res=>{
      var response = res['response'];
      if(response.code==0){
        this.SourceVerificationList = response.data.verification_source;
        this.PeriodsList = response.data.periods;
      }else{
      this.toastr.error(response.msg);

      }
    },err=>{
      this.toastr.error(err.message);
    });
  }

  deleteIncome(income,popupRef){

    this.modalService.open(popupRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false}).result.then(res=>{
      if(res=='delete'){
         this.FamilyIncomeList  = this.FamilyIncomeList.filter(p=>p.id!=income.id);
         this.deleteFamilyMemberIncome(income);
      }
    });

  }

  deleteFamilyMemberIncome(income){
    let obj = {
      id : income.id
    }
    this.shareData.showHideLoader('show');
    this.income = null;
    this.userService.deleteFamilyIncome(obj).subscribe(res=>{
      let response = res['response'];
      this.shareData.showHideLoader('hide');
      if(response.code == 0){
        this.toastr.success("Income deleted successfully.");
        this.searchFamilyIncomeList();
      }else{
        this.toastr.error(response.msg);
      }

    },err=>{
      this.shareData.showHideLoader('hide');
      this.toastr.error(err.message);
    })
  }

  openAddIncome(income_=null){
    this.IncomeTitle = income_ && income_.id ? 'Edit' : 'Add';
    this.income = income_ ? {
      id:income_.id,
      patient_family_id :income_.patient_family_id,
      pid : income_.pid,
      period : income_.period,
      income : income_.income,
      family_members_count : income_.family_members_count,
      effective_from : this.shareData.convertDate(income_.effective_from,true),
      effective_to : this.shareData.convertDate(income_.effective_to,true),
      employer: income_.employer,
    } : null;
    this.incomeFormObj = Object.assign({},this.incomeForm.getRawValue());
    // this.popupSettings.model = this.modalService.open(this.IncomePopup,{ size: 'lg', windowClass: 'mid-modal-window', });
    // this.popupSettings.model.result.then(resultRes=>{
    // });

  }

  addIncomeUpdated(event){
      if(event){
        this.income = null;
        this.searchFamilyIncomeList();
      }
  }
  assignIncomeList(){
    this.FamilyMembersList = [];
    if(this.incomeForm.get('gross_income').value){
      this.FamilyIncomeList = Object.assign([],this.familyIncomeData['gross_incomes']);
    }else{
      this.FamilyIncomeList = [];
      var familyList = this.familyIncomeData['family_income'] ? this.familyIncomeData['family_income'] : [];
      var incomes = familyList.map((item) => {
        let familyIc = Object.assign([],item.FamilyIncome);
        var income = item.FamilyIncome.filter(inc=>inc.status);
        income = (income && income.length>0)?income[0] : item.FamilyIncome[0];
        if(income){
          if(income.status){
            income.name = item.PatientFamily.full_name?item.PatientFamily.full_name:item.PatientFamily.name;
            let idx = item.FamilyIncome.findIndex(p=>p.id==income.id);
            if(idx>-1){
              familyIc.splice(idx,1);
              income.childs = familyIc;
            }
          }else{
            income = {
              name : item.PatientFamily.full_name?item.PatientFamily.full_name:item.PatientFamily.name,
              childs : item.FamilyIncome.slice(0,item.FamilyIncome.length)
            };
          }
          income.childs.map(p=>p.name=income.name);
        }else if(item && item.PatientFamily){
          income = {
            name : item.PatientFamily.full_name?item.PatientFamily.full_name:item.PatientFamily.name
          };

        }
        return income;
      });
      this.FamilyIncomeList.push(...incomes.filter(p=>p!=null));
      this.FamilyMembersList.push(...familyList.map(p=>p.PatientFamily));
    }
    
  }
  grossIncomeToggled(evt){
    console.log("Evt:",evt);
    this.form.gross_income.setValue(evt);
    this.assignIncomeList();
  }

}
