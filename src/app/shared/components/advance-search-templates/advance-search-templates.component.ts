import { Component, OnInit, Input, ViewChild, ViewChildren } from '@angular/core';
import { FormBuilder, FormGroup, FormControl } from '@angular/forms';
import { Subscriber, Observable, Subscription } from 'rxjs';
import { Practice } from '../../models/Practice';
import { ShareDataService } from '../../services/share-data/share-data.service';

@Component({
  selector: 'app-advance-search-templates',
  templateUrl: './advance-search-templates.component.html',
  styleUrls: ['./advance-search-templates.component.css']
})
export class AdvanceSearchTemplatesComponent implements OnInit {
  current_practice_id = localStorage.getItem('current_practice_id');
  @ViewChildren('planSearch')planSearch;
  @ViewChild('billingProviderSearch') billingProviderSearch;
  @ViewChild('locationSearch') locationSearch;
  @ViewChild('patientSearch') patientSearch;
  @ViewChild('providerSearch') providerSearch;
  @ViewChild('batchPrintNumberSearch') batchPrintNumberSearch;
  planSearchTemplatesList:any = [];
  isDentalEnabled = false;
  isDental = false;
  include_inactive = this.current_practice_id == '165'? false : true;
  private form = this.fb.group({
    plan_name : ['',[]],  
    plan_id : ['',[]],
    billing_provider_name : ['',[]],  
    billing_provider_id : ['',[]],     
    location : ['',[]],  
    location_id : ['',[]],    
    patient_name : [null,[]],    
    pid : [null,[]],    
    provider_name : [null,[]],    
    provider : [null,[]], 
    statement_batch_number : [null,[]],    
    batch_id : [null,[]], 
  });

  constructor(private fb : FormBuilder,
    private shareData : ShareDataService,) { }

  
  ngOnInit() {
    this.subscribeCurrentPractice();
  }
  public setSearchOption(searchOptions: any): Observable<boolean>
  {
    this.prepareForm(searchOptions);
    return new Observable<boolean>(subs => {
      this.subscriber = subs;
    });
  }

  public getForm()
  {
    return this.form;
  }

  getSelectedPlan(planID,controlName){
    let id = planID.plan_id?planID.plan_id : planID;
    if(this.subForm.get(controlName)){
      this.subForm.get(controlName).setValue(id);
    }
  }
  // ****************************************
  @ViewChildren('providerTemplate')providerTemplate;
  @ViewChildren('refProviderSearch')refProviderTemplate;
  subscriber: Subscriber<boolean>;
  providerTemplatesList:any = [];
  refProviderTemplatesList:any = [];
  searchOptions:any;
  templateConfig:any = {
    planSearch: [],
    refProviderSearch:[],
    providerTemplate:[],
    locationSearch:{
      patchName:'location_name',
      controlName:'location_id'
    },
    patientSearch:{
      patchName:'patient_name',
      controlName:'pid',
      template_label : 'Patient'
    },
    batchPrintNumberSearch:{
      patchName:'statement_batch_number',
      controlName:'batch_id'
    },
  }
  private subForm = this.fb.group({});
  ngAfterViewInit(){
    this.providerTemplatesList = this.providerTemplate.toArray();
    this.refProviderTemplatesList = this.refProviderTemplate.toArray();
    this.assignTemplates(this.templateConfig.providerTemplate,this.providerTemplatesList);
    this.assignTemplates(this.templateConfig.refProviderSearch,this.refProviderTemplatesList);
    this.planSearchTemplatesList = this.planSearch.toArray();
    this.assignTemplates(this.templateConfig.planSearch,this.planSearchTemplatesList);
    this.subscriber.next(this.searchOptions);
    this.subscriber.complete();
    // console.log('to array ---',this.providerTemplatesList, 'options ---',this.searchOptions);
  }
  assignTemplates(templates,templateList){
    let template:any;
    templates.forEach((element,i) => {
      template = templateList[i];
      this.searchOptions.fields.forEach(option=>{
        if(option.name == element.controlName){
          option.template = template;
        }else if(option.children){
          option.children.forEach(child => {
            if(child.name == element.controlName){
              child.template = template;
            }
          });
        }
      });
    });
  }
  prepareForm(options){
    // console.log('options ---',options,'children ---',this.providerTemplate);
    this.checkElementTemplates(options.fields);
    this.searchOptions = options;
    // console.log('form ---',this.subForm.controls);
  }
  checkElementTemplates(fields){  
    let controlName, templateName;
    fields.forEach(element => {
      if(element.type == 'template' && (!element.template || element.reset)){
        // console.log('element in template --------------',element);
        controlName = element.name;
        templateName = element.template_name;
        let ctrl = element.form && element.form.controls[controlName]? element.form.controls[controlName] : new FormControl(null);
        this.subForm.addControl(controlName,ctrl);
        if(templateName == 'providerTemplate' || templateName == 'refProviderSearch'){
          this.getProviderTemplateArray(element);
        }else if(templateName == 'planSearch'){
          this.getPlanTemplateArray(element);
        }
        else{
          this.templateConfig[templateName].controlName = controlName;
          if(element['template_label']){
            this.templateConfig[templateName]['template_label'] = element['template_label'];
          }
          element.template = this[templateName];
          this.subForm.addControl(this.templateConfig[templateName].patchName,new FormControl(null));
        }
        element.form = this.subForm;
        this.setTemplateControlNames(element);
        


      }
      if(element.children){
        this.checkElementTemplates(element.children);
      }
    });
  }
  getProviderTemplateArray(element){
    // console.log('get array --',element);
    let provider:any = {
        patchName:element.name+'_name',
        controlName:element.name,
        provider_type:element.provider_type || 'rendering',
        label:element.label,
        isUser:element["isUser"] ? element["isUser"] : false,
        isMultiple : element["isMultiple"]?element["isMultiple"] : false
      }
      let newCtrl = element.form && element.form.controls[element.name+'_name']? element.form.controls[element.name+'_name'] : new FormControl(null);

    this.subForm.addControl(element.name+'_name',newCtrl);
    this.templateConfig[element.template_name].push(provider);
  }
  setTemplateControlNames(element){
    let ctrlArr = [];
    let templateName = element.template_name;
    
    if(this.templateConfig[templateName]){
      if(this.templateConfig[templateName][0]){
        for(let i=0;i<this.templateConfig[templateName].length;i++){
          if(this.templateConfig[templateName][i].controlName==element.name){
            var template = this.templateConfig[templateName][i];
            if( template.patchName){
              ctrlArr.push(this.templateConfig[templateName][i].patchName);
            }
            if(template.controlName){
              ctrlArr.push(this.templateConfig[templateName][i].controlName);
            }

            element['templateContolList'] = ctrlArr;
            break;

          }
          

        }
        
      }else{
        var template = this.templateConfig[templateName];
        if( template.patchName){
          ctrlArr.push(this.templateConfig[templateName].patchName);
    
        }
        if(template.controlName){
          ctrlArr.push(this.templateConfig[templateName].controlName);
        }
        element['templateContolList'] = ctrlArr;

      }

    }
    
  }
  getPlanTemplateArray(element){
    let plan:any = {
        patchName:element.name+'_name',
        controlName:element.name,
        label:element.label,
        isDental:element.isDental,
        isDentalCheckboxDisabled:element.isDentalCheckboxDisabled
      }
      let newCtrl = element.form && element.form.controls[element.name+'_name']? element.form.controls[element.name+'_name'] : new FormControl(null);

    this.subForm.addControl(element.name+'_name',newCtrl);
    this.templateConfig[element.template_name].push(plan);
  }
  ngOnDestroy(){
    if(this.currentPracticeSubscription){
      this.currentPracticeSubscription.unsubscribe();
    }
  }
  /**************************************************
            CURRENT PRACTICE STATUS SUBSCRIPTION
  **************************************************/
      currentPracticeSubscription : Subscription;
      currentPractice : Practice = null;
      subscribeCurrentPractice(){
        this.currentPracticeSubscription = this.shareData.currentPractice$.subscribe(currPractice=>{
          if(this.currentPractice && this.currentPractice.id != currPractice.id){
            return;
          }
          this.currentPractice = currPractice;
  
          if(this.currentPractice){
            this.isDentalEnabled = this.currentPractice['is_dental'];
          }
        })
      }
  /******************************************************/
  selectedProvider(event){
    console.log(event);
  }
  onDentalPlanCheckboxChange(plan_name,plan_id){
    this.subForm.get(plan_name).setValue('');
    this.subForm.get(plan_id).setValue('');
  }
}
