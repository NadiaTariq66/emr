import { Component, OnInit, Input, Output, EventEmitter, OnDestroy } from '@angular/core';
import { Observable, of, Subscription } from 'rxjs';
import { debounceTime, distinctUntilChanged, switchMap, map } from 'rxjs/operators';
import { PatientService, ShareDataService } from 'src/app/shared';
import { NgbModal, NgbActiveModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { isArray } from 'util';

@Component({
  selector: 'app-plan-search',
  templateUrl: './plan-search.component.html',
  styleUrls: ['./plan-search.component.css']
})
export class PlanSearchComponent implements OnInit,OnDestroy {

  @Input() parentForm;
  @Input('planControlName') planControlName:string = 'plan_name';
  @Input('self_pay_required') self_pay_required:string = 'false';
  @Input() controlID:string = 'plan_id';
  @Input() formSubmitted;
  @Input() componentName="";
  @Input() allowFreeText:boolean = false;
  @Output() selectedPlan = new EventEmitter<any>();
  @Output() clearAddressList = new EventEmitter<any>();
  @Output() modalClosed = new EventEmitter<any>();
  showInputLoader : boolean = false;
  companiesList = [];
  modalRef:NgbModalRef;
  @Input('isFromDentalPlans') isFromDentalPlans:boolean = false;
  @Input('includeSelfPayLabelCheckbox') includeSelfPayLabelCheckbox = false;
  @Input('isDentalEnabled') isDentalEnabled = false;
  @Input('isDental') isDental = false;
  @Input('selfPayCheckBox') selfPayCheckBox = false;
  constructor(
    private patientService : PatientService,
    private modalService : NgbModal,
    private shareData : ShareDataService
  ) { }

  ngOnInit() {
    this.subscribeFinancialClassStatus();
    // console.log("this.planControlName ---",this.planControlName,'form ---',this.parentForm);
  }
  ngOnDestroy(): void {
    if(this.financialClassSubscription){
      this.financialClassSubscription.unsubscribe();
    }
  }
  ngOnChanges(changes){
    // console.log('Savi Form changes submit:',changes);
    if(changes){
      if(changes.formSubmitted && changes.formSubmitted.currentValue){
        this.formSubmitted = changes.formSubmitted.currentValue;

      }
    }

  }
  searchPlan = (text$: Observable<string>) =>
      text$.pipe(
        debounceTime(200),
        distinctUntilChanged(),
      //   switchMap(term =>term.length<3?[]:this.companiesList.length!=0 && this.companiesList.filter(p=>p.name.toLowerCase().indexOf(term.toLowerCase())>-1).length!=0?of(this.companiesList.filter(p=>p.name.toLowerCase().indexOf(term.toLowerCase())>-1).splice(0,10)):
      // term==""?of(this.companiesList):this.getCompaniesList(term))
      // switchMap(term =>term.length<3?[]:this.companiesList.length!=0 && this.companiesList.filter(p=>p.name.toLowerCase().indexOf(term.toLowerCase())>-1).length!=0?of(this.companiesList.filter(p=>p.name.toLowerCase().indexOf(term.toLowerCase())>-1).splice(0,10)):
      // term==""?of(this.companiesList):this.getCompaniesList(term))
      switchMap(term =>term.length<3?[]:this.getCompaniesList(term))
      )
  planFormatter = (plan) =>{
    // console.log("plan in formatter ---", plan);
    if(plan){
      if(plan.id && plan.name){
        let plan_type = plan.plan_type?plan.plan_type : '';
        this.selectPlan({plan_id : plan.id,plan_type : plan_type,plan_category:plan.category_name,PolicyNumberFormat:plan.PolicyNumberFormat});
        return this.isFinancialClassEnabled && plan.financial_clause ?  plan.name +' - '+ plan.financial_clause : plan.name;

      }
      else{
        return plan;
      }
    }else{
      //This check is only for fee schedule
      //component to provide 'All' option selection.
      if(this.componentName!=""){
        this.selectPlan({id : '',name:'All'});
        return "All";


      }else{
        this.selectPlan('');

      }
    }
  } 
  getCompaniesList(keyword?:string){
    let paramObj = {
      params:{
        keyword : keyword,
        response : 'detailed',
        self_pay_required : this.self_pay_required,
        ipms:true,
      }
    }
    if(this.isDental){
      paramObj.params['plan_type'] = '2';
    }
    this.showInputLoader = true;
     var result= this.patientService.getPlanListLookup(paramObj);
    return result.pipe(map(res=>{
    this.showInputLoader = false;

      this.companiesList = res['response']['data'];
      if(this.isSMCPractice && isArray(res['response']['data'])){
        const updatedArray = res['response']['data'].map(obj => {
          if (obj.name.includes("FFS")) {
            obj.name = obj.name.replace("FFS", "");
          }else if (obj.name.includes("(FFS)")) {
            obj.name = obj.name.replace("(FFS)", "");
          }
          return obj;
        });
        return updatedArray;
      }else{
        return res['response']['data'];
      }
    },err=>{
    this.showInputLoader = false;

    }))
  }
  clearLookup(val,instanceRef,controlName,ctrlIDName,plan_id_ctrl){
    setTimeout(() => {
      var value = this.parentForm.controls[controlName].value;
      // console.log("in lookup clear ---value ---",value,'controlName---',controlName,'ctrlIDName---',ctrlIDName,'plan_id_ctrl---',plan_id_ctrl);
      if(typeof(value)=='object'){
    
      }else if((typeof value=='string'||typeof value=='undefined') && this.parentForm.controls[controlName].dirty){
        
        instanceRef.dismissPopup();
        this.showInputLoader = false;
        if(!this.allowFreeText) {
          if(this.parentForm.controls[controlName]){
            this.parentForm.controls[controlName].setValue('');
          }
          if(this.parentForm.controls[ctrlIDName]){
         
            this.parentForm.controls[ctrlIDName].setValue('');
  
             //ctrlIDName -> Provider
            //It means Control is related to insurance SO
            this.companiesList = [];
            this.clearAddressList.emit();
          }
          if(this.parentForm.controls[plan_id_ctrl]){
            this.parentForm.controls[plan_id_ctrl].setValue('');
          }
        }
      }
    }, 200); 
  }
  selectPlan(plan){
    console.log('Selected Plan:',plan);
    //This check is only for fee schedule
    //component to provide 'All' option selection.
    if(this.componentName!=""){
      if(plan.name){
        // if(this.parentForm.get(this.controlID)){
        //   this.parentForm.get(this.controlID).setValue('');
    
        // }
      }else{
        this.selectedPlan.emit(plan);
      }
      // if(this.parentForm.get(this.planControlName)){
      //   this.parentForm.get(this.planControlName).setValue(id);
  
      // }
    }else{
      this.selectedPlan.emit(plan);

    }
  }
  selectPlanLookup(event){
    // console.log("select plan event ---",event);
  }
  openPlanSearchPopup(popupRef){
    // console.log('ParentFormStatus:',this.parentForm.controls[this.planControlName]);
    if(this.parentForm.controls[this.planControlName].status!='DISABLED'){
      this.modalRef = this.modalService.open(popupRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false,size:'lg'});
      this.modalRef.result.then(resultRes=>{
        if(this.parentForm.get('provider')){
          this.companiesList = [];
          if(this.parentForm.get('provider').value!=''){
            //This is not working properly. let's with it later
            // this.modalClosed.emit()
          }
        }
       
      });
    }
  }
  selectPlanFromList(plan){
    // console.log('Selected Plan ...:',plan)
    this.parentForm.get(this.planControlName).setValue(plan);
    this.modalRef.close();
  }
  clearLookupSearch(form , ctrlName , ctrl,plan_id_ctrl){
    // console.log('PP Form:',form);
    
    if(form.controls[ctrlName].status!="DISABLED"){
      if(form.controls[ctrlName]){
      form.controls[ctrlName].setValue('');

      }
      if(form.controls[ctrl]){
        form.controls[ctrl].setValue('');

        //Ctrl -> Provider
        //It means Control is related to insurance SO
        this.companiesList = [];
        this.clearAddressList.emit();

      }
      if(form.controls[plan_id_ctrl]){
        form.controls[plan_id_ctrl].setValue('');
  
        }

    }
    
  }

  getTooltip(){
        if(this.parentForm.controls[this.planControlName].value){
          if(this.isFinancialClassEnabled && this.parentForm.controls[this.planControlName].value.financial_clause){
            return this.parentForm.controls[this.planControlName].value.name + ' - ' + this.parentForm.controls[this.planControlName].value.financial_clause;
          }
          else{
            return this.parentForm.controls[this.planControlName].value.name;
          }
        }
        else{
          return;
        }
  }

  get isSMCPractice(){
    return localStorage.getItem('current_practice_id') == '165';
  }
  get isBangaliPractice(){
    return localStorage.getItem('current_practice_id') == '102';
  }
  financialClassSubscription : Subscription;
  isFinancialClassEnabled : boolean = false;
  subscribeFinancialClassStatus(){
    this.financialClassSubscription = this.shareData.financialClassStatusObs.subscribe(status=>{
      this.isFinancialClassEnabled = status;
      console.log('isFinancialClassEnabled:',this.isFinancialClassEnabled);
    });
  }
  onSelfPayCheckBoxChange(evt){
    if(this.parentForm.controls[this.planControlName]){
      if(this.selfPayCheckBox){
          this.parentForm.get(this.planControlName).setValue({ id:'-1' , name:'Patient' });
      }else{
          this.clearLookupSearch(this.parentForm,this.planControlName , 'provider',this.controlID);
      }
    }
  }
  onDentalPlanCheckboxChange(isDental){
    this.clearLookupSearch(this.parentForm,this.planControlName , 'provider',this.controlID);
  }
 

}
