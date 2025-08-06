import { Component, OnInit, Input,OnDestroy } from '@angular/core';
import { ToastrService } from 'ngx-toastr';
import { SettingService } from 'src/app/shared/services';
import { FormBuilder, FormArray } from '@angular/forms';

@Component({
  selector: 'app-cpt-ayalysis-report-filter',
  templateUrl: './cpt-ayalysis-report-filter.component.html',
  styleUrls: ['./cpt-ayalysis-report-filter.component.css']
})
export class CptAyalysisReportFilterComponent implements OnInit, OnDestroy {

  @Input('type') type = "single";
  @Input('default_rows') default_rows = 4;
  @Input('parent_form') parent_form = null;
  @Input('hidden_key_name') hidden_key_name = '';
  @Input('control_name') control_name = '';
  @Input('is_Clear') is_Clear = false;
  modifierList=[];
  formSubscription;
  parentFormSubscription;
  constructor(
    private fb : FormBuilder,
    private toasterService : ToastrService,
    private settingService : SettingService,
  ) { }

  filterform = this.fb.group({
    cpt_code : ['' , []],
    modifiers : ['' , []],
    cpt_from : ['' , []],
    cpt_to : ['' , []],
    cpt_list: this.fb.array([
      this.fb.group({
      cpt_code : ['',[]],
      modifiers : ['' , []]})
    ]),
  });

  ngOnInit() {

    this.getModifierLookup();

    if(this.type=='list'){
      this.AddControl(this.default_rows);
    }

    this.formChangesSubscription();

  }

  formChangesSubscription(){

    this.formSubscription = this.filterform.valueChanges.subscribe(change=>{

      if(this.parent_form && this.hidden_key_name){
        var values = Object.assign({},this.filterform.getRawValue());

        if(this.type=='single')
        {
          if(values['cpt_code'] || (values['modifiers'] && values['modifiers'].length>0) )
          {
            values = [{
              cpt_code: values['cpt_code'],
              modifiers: values['modifiers'] ? values['modifiers'].join(',') : '' 
            }]
          }
          else{
            values = null;
          }
        }
        else if(this.type=='range')
        {
          if(values['cpt_from'] || values['cpt_to'] || (values['modifiers'] && values['modifiers'].length>0) )
            {
              values = [{
                cpt_from: values['cpt_from'],
                cpt_to: values['cpt_to'],
                modifiers: values['modifiers'] ? values['modifiers'].join(',') : '' 
              }]
            }
            else{
              values = null;
            }
        }
        else if(this.type=='list')
        {
          var list = [];
          values['cpt_list'].forEach(element => {
            
            if(element['cpt_code'] || (values['modifiers'] && values['modifiers'].length>0) )
            {
              list.push({
                cpt_code: element['cpt_code'],
                modifiers: element['modifiers'] ? element['modifiers'].join(',') : ''
              });
            }

          });

          if(list.length>0)
             values = list;
          else
             values = null;
        }
        else {
          values = null;
        }

        if(values)
           this.parent_form.controls[this.hidden_key_name].setValue(JSON.stringify(values));
        else
           this.parent_form.controls[this.hidden_key_name].setValue('');

      }

    });

    if(this.parent_form.controls[this.control_name]){

      this.parentFormSubscription  = this.parent_form.controls[this.control_name].valueChanges.subscribe(change=>{

        if(change == null){
          this.filterform.reset();
        }
  
      });

    }
   
    
  } 

  ngOnDestroy(): void {

    if(this.parent_form && this.hidden_key_name){
      this.parent_form.controls[this.hidden_key_name].setValue('');
    }

    if(this.formSubscription){
      this.formSubscription.unsubscribe();
    }

    if(this.parentFormSubscription)
       this.parentFormSubscription.unsubscribe();

  }

  getModifierLookup(){
    var paramObj = {params : {cache : true}};
    this.settingService.getModifierLookup(paramObj).subscribe(res=>{
      var response = res['response'];
      if(response.code==0){
        this.modifierList = response.data;
      }else{
      this.toasterService.error(response.msg);
  
      }
    },err=>{
      this.toasterService.error(err.message);
    });
  }

  get form(){
    return this.filterform.controls;
  }

  get CPTListArr(): FormArray {
    return this.filterform.get('cpt_list') as FormArray;
  };

  AddControl(number=0){

    for (let index = 0; index < number; index++) {
     
      this.CPTListArr.push(
        this.fb.group({
          cpt_code : ['',[]],
          modifiers : ['' , []]
        })
      );
    } 

  }




}
