import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { ToothModel } from 'src/app/shared/models/Charges/ToothModel';
import { ShareDataService } from 'src/app/shared';
import { BillingService } from '../../billing.service';
import { ToastrService } from 'ngx-toastr';
import { FormArray } from '@angular/forms';
import { Tooth, Surface } from 'src/app/shared/models/Charges/tooth';

@Component({
  selector: 'app-tooth-chart',
  templateUrl: './tooth-chart.component.html',
  styleUrls: ['./tooth-chart.component.css']
})
export class ToothChartComponent implements OnInit {

  @Input('chargeForm') chargeForm = null;
  @Input('componentName') componentName = null;
  @Output('change') change = new EventEmitter<any>();
  tooth_model : ToothModel = new ToothModel();
  chargeList = [];
  patientSubscription;
  missingToothSubscription;
  toBeToothSubscription;
  chargeProceduresSubscription;
  missing_tooths = [];
  Tooth_Chart = [];
  ToothHistory = [];
  ToothStatus = [];
  currentTooth=null;
  constructor(
    private shareData : ShareDataService,
    private billingService : BillingService,
    private toasterService : ToastrService,
  ) { }

  ngOnInit() {

    this.pateintSubscription();
    this.setMissingToothSubscription();
    this.setToBeExtractedToothSubscription();
  }

  ngAfterViewInit()
  {
    setTimeout(() => {
      this.setToothsSubscription();
    }, 200);
  }

  get form(){
    return this.chargeForm.controls;
  }

  private get CPTControlsArr(): FormArray {
    return this.chargeForm.get('ChargeProcedure') as FormArray;
  };
  
  ngOnDestroy(){
    
    if(this.patientSubscription){
      this.patientSubscription.unsubscribe();
    }
    if(this.missingToothSubscription){
      this.missingToothSubscription.unsubscribe();
    }
    if(this.toBeToothSubscription){
      this.toBeToothSubscription.unsubscribe();
    }
    if (this.chargeProceduresSubscription) {
        this.chargeProceduresSubscription.unsubscribe();
    }

  }

  pateintSubscription(){

    this.patientSubscription = this.form.pid.valueChanges.subscribe(values=>{

      if(values && values>0){
          this.getChargeHistory();
      }
      else{
        this.resetChargeToothHistory();
        this.change.emit({ key:'missing_tooths',value:[]});
        this.MapChart();
      }

    });

  }

  setMissingToothSubscription(){

    this.missingToothSubscription = this.form.missing_tooths.valueChanges.subscribe(tooths=>{

      this.resetMissingTooth();
      if(tooths && tooths.length > 0){
        tooths = tooths.filter(p=>p.isSelected==false);
        tooths.forEach(element => {

          var too = this.Tooth_Chart.filter(p=>p.tooth_number == element.title);
          if(too && too.length>0){
            too[0]['Tooth'].is_missing = true;
            too[0]['Tooth'].is_tobe_extracted = false;
            too[0]['Tooth'].is_history = false;
          }
          else{
            var tooth  = new Tooth(new Surface(),new Surface(),new Surface(),new Surface(),new Surface());
            tooth.is_missing = true;
            this.Tooth_Chart.push({
              tooth_number:element.title,
              Tooth : tooth
            });
          }

        });
      }

      this.MapChart();

    });
  }

  setToBeExtractedToothSubscription(){

    this.toBeToothSubscription = this.form.to_be_extracted_tooths.valueChanges.subscribe(tooths=>{

      this.resetTobeExtractedTooth();
      if(tooths && tooths.length > 0){
        
        tooths.forEach(element => {
          var too = this.Tooth_Chart.filter(p=>p.tooth_number == element.title);
          if(too && too.length>0){
            too[0]['Tooth'].is_tobe_extracted = true;
            too[0]['Tooth'].is_missing = false;
            too[0]['Tooth'].is_history = false;
          }
          else{
            var tooth  = new Tooth(new Surface(),new Surface(),new Surface(),new Surface(),new Surface());
            tooth.is_tobe_extracted = true;
            this.Tooth_Chart.push({
              tooth_number:element.title,
              Tooth : tooth
            });
          }
          
        });
      }

      this.MapChart();

    });
  }

  
  setToothsSubscription() {

    this.chargeProceduresSubscription = this.CPTControlsArr.valueChanges.subscribe(charges=>{

      
      this.resetChargeProcedeuresTooth();
      charges.forEach((charge,index) => {

        if(charge.tooth_number && charge.tooth_number.option_id){
          this.fillToothChart(charge.tooth_number.option_id,charge.surface,true);
        }

        charge.additional_tooth_array.forEach(element => {
          if(element.tooth_number){
            this.fillToothChart(element.tooth_number,element.surfaces,true);
          }
        });

      });

      this.MapChart();

    });


  }

  fillToothChart(tooth_number,surface,is_selected=false, history = null){

    var too = this.Tooth_Chart.filter(p=>p.tooth_number == tooth_number);
    if(too && too.length>0){
      too[0]['Tooth'] =  this.setSurfaces(tooth_number,surface,is_selected,too[0]['Tooth']).tooth;

      too[0]['Tooth'].is_missing = false;
      too[0]['Tooth'].is_tobe_extracted = false;
      too[0]['Tooth'].is_history = false;

      if(history && too[0]['history'] && too[0]['history'].length>0){
        too[0]['history'].push(history)
      }
      else if(history)
         too[0]['history'] = [history];
  
       
    }
    else{
      var res_obj  = this.setSurfaces(tooth_number, surface,is_selected);
      if(res_obj.is_toadd){
        this.Tooth_Chart.push({
          tooth_number:tooth_number,
          Tooth : res_obj.tooth,
          history : history ? [history] : []
        });
      }
    }

  }

  setSurfaces(tooth_number, surface, is_selected = false, tooth:Tooth = new Tooth(new Surface(),new Surface(),new Surface(),new Surface(),new Surface()),is_history = false){
    var is_toadd = false;
    if(surface && surface.length>0)
    {
      var  Tootmodel : ToothModel = new ToothModel();
      var tooth_mapping : Tooth  = Tootmodel.getMappingObject(tooth_number);

      if(tooth_mapping){

        surface.forEach(element => {

          if(tooth_mapping.left_side.name == element.title){
            tooth.left_side.name = element.title;
            tooth.left_side.is_selected = is_selected;
            tooth.left_side.is_history = is_history
          }
          else if(tooth_mapping.right_side.name == element.title){
            tooth.right_side.name = element.title;
            tooth.right_side.is_selected = is_selected;
            tooth.right_side.is_history = is_history
          }
          else if(tooth_mapping.top_side.name == element.title){
            tooth.top_side.name = element.title;
            tooth.top_side.is_selected = is_selected;
            tooth.top_side.is_history = is_history
          }
          else if(tooth_mapping.bottom_side.name == element.title){
            tooth.bottom_side.name = element.title;
            tooth.bottom_side.is_selected = is_selected;
            tooth.bottom_side.is_history = is_history
          }
          else if(tooth_mapping.center_side.name == element.title){
            tooth.center_side.name = element.title;
            tooth.center_side.is_selected = is_selected;
            tooth.center_side.is_history = is_history
          }
  
        });

        is_toadd = true;

      }
    }

    return { is_toadd:is_toadd, tooth:tooth };
  }

  getChargeHistory(){

    var paramObj = {
      params : {
        pid : this.form.pid.value,
        appointment_type_id : 2,
        response: 'detailed'
      }
    }

    this.shareData.showHideLoader('show');
      this.billingService.getChargeHistory(paramObj).subscribe(res=>{
        var response = res['response'];
        this.shareData.showHideLoader('hide');
         this.chargeList = [];
          if(response.code==0){
            if(response.data){
              this.chargeList = response.data; 
              this.resetChargeToothHistory();
              this.chargeList.forEach(charge => {

                
                if(charge['BillingCharge'] && charge['BillingCharge'].id){

                  this.mapChargelevelHistory(charge['BillingCharge'],'charge');
                  this.mapProcedureLevelHistory(charge['BillingCharge'].id,'charge', charge['BillingCharge'].BillingChargeProcedure);

                }
                else if(charge['Charge'] && charge['Charge'].id){
                  
                  this.mapChargelevelHistory(charge['Charge'],'e_superbill');
                  this.mapProcedureLevelHistory(charge['Charge'].id,'e_superbill', charge['Charge'].ChargeProcedure);

                }
               


              });

              // Color Mapping.
              this.chartColorMapping();

              // Map all changes on Chart.
              this.MapChart();

              // Emit Missing Tooths.
              if(this.missing_tooths.length>0)
                 this.change.emit({ key:'missing_tooths',value:this.missing_tooths});

            }
          }else{
           this.toasterService.error(response.msg);
          }
      },err=>{
        this.shareData.showHideLoader('hide');
        this.toasterService.error(err.message);
      });
  }

  chartColorMapping(){

    this.Tooth_Chart.forEach(element => {

      var missing_index = element.history.indexOf(element.history.filter(p=>p.is_missing==true)[0]);
      var extracted_index = element.history.indexOf(element.history.filter(p=>p.is_tobe_extracted==true)[0]);
      var current_charge_index = this.componentName == 'charge' ? 
                                   element.history.indexOf(element.history.filter(p=>p.history_from=='charge' && p.charge_id == this.form.id.value)[0]): 
                                   (this.componentName == 'eSuperBill' ? 
                                   element.history.indexOf(element.history.filter(p=>p.history_from=='e_superbill' && p.charge_id == this.form.id.value)[0]) : -1);

      // On Edit Case fill with current and below history
      if(current_charge_index>=0){

        var before_current = [];

        if(current_charge_index == 0){
          if(missing_index==0){
            element.Tooth.is_missing=true;
            element.Tooth.is_history=true;
          }
          else if(extracted_index==0){
            element.Tooth.is_tobe_extracted=true;
            element.Tooth.is_history=true;
          }
          else if(missing_index>0)
             before_current = this.sliceHistory(element,current_charge_index,missing_index);
          else if(extracted_index>0)
             before_current = this.sliceHistory(element,current_charge_index,extracted_index);
          else
             before_current = element.history;

             before_current.forEach(obj => {
              this.setSurfaces(obj.tooth_number,obj.surfaces.split(',').map(p=> {return { title: p }}),true,element.Tooth,true);
            });
        }
        else if(current_charge_index > 0){
          
          if(missing_index>=0){

            if(current_charge_index <= missing_index)
                before_current = this.sliceHistory(element,current_charge_index,missing_index);
            else if(current_charge_index > missing_index)
                before_current = this.sliceHistory(element,current_charge_index,element.history.length-1);
          }
          else if(extracted_index>=0){

            if(current_charge_index <= extracted_index)
                before_current = this.sliceHistory(element,current_charge_index,extracted_index);
            else if(current_charge_index > extracted_index)
                before_current = this.sliceHistory(element,current_charge_index,element.history.length-1);
          }
          else{
              before_current = this.sliceHistory(element,current_charge_index,element.history.length-1);
          }

          before_current.forEach(obj => {
            this.setSurfaces(obj.tooth_number,obj.surfaces.split(',').map(p=> {return { title: p }}),true,element.Tooth,true);
          });
        }

      }else{

        if(this.form.id.value) // On Edit will show only that charge Impact.
           return; // so we are on edit and that tooth history not have this change id.means in this change user have not made any change on that tooth.

          if(missing_index>=0 || extracted_index>=0){
            var before_missing = [];
            var before_extracted = [];

          if(missing_index==0){
            element.Tooth.is_missing=true;
            element.Tooth.is_history=true;
          }
          else if(missing_index>0)
              before_missing = this.sliceHistory(element,0,missing_index);
          else if(extracted_index==0){
            element.Tooth.is_tobe_extracted=true;
            element.Tooth.is_history=true;
          }
          else if(extracted_index>0)
              before_extracted = this.sliceHistory(element,0,extracted_index);

          before_missing.forEach(obj => {
            this.setSurfaces(obj.tooth_number,obj.surfaces.split(',').map(p=> {return { title: p }}),true,element.Tooth,true);
          });

          before_extracted.forEach(obj => {
            this.setSurfaces(obj.tooth_number,obj.surfaces.split(',').map(p=> {return { title: p }}),true,element.Tooth,true);
          });
            
        }
        else{
          element.history.forEach(obj => {
            this.setSurfaces(obj.tooth_number,obj.surfaces.split(',').map(p=> {return { title: p }}),true,element.Tooth,true);
          });
        }
      }

     });

  }

  sliceHistory(element, start_index,end_index){

    var items = [];
    element.history.forEach((item,index)=>{
      if(index>=start_index && index<=end_index)
      items.push(item);
    })
    return items;

  }

  mapChargelevelHistory(charge,history_from){

    if(charge['tooth_statuses_n_numbers']){

      var m_ids = charge['tooth_statuses_n_numbers']['M'].split(',');
      var e_ids = charge['tooth_statuses_n_numbers']['E'].split(',');

      // Add Missing Tooths
      m_ids.forEach(element => {
        if(element){
          var too = this.Tooth_Chart.filter(p=>p.tooth_number == element);
          if(too && too.length>0){
            var history = {
              date: charge.created,
              code: '',
              tooth_number: element,
              surfaces: '',
              pci: '',
              is_tobe_extracted:false,
              is_missing:true,
              charge_id:charge.id,
              history_from:history_from
            }
            too[0].history ? too[0].history.push(history) : too[0].history = [history];
          }
          else{
            var tooth  = new Tooth(new Surface(),new Surface(),new Surface(),new Surface(),new Surface());
            this.Tooth_Chart.push({
              tooth_number:element,
              Tooth : tooth,
              history : [{
                date: charge.created,
                code: '',
                tooth_number: element,
                surfaces: '',
                pci: '',
                is_tobe_extracted:false,
                is_missing:true,
                charge_id:charge.id,
                history_from:history_from
              }]
            });
          }

           //collect missing tooths
          if(this.missing_tooths.indexOf(element)<0 && this.form.id.value != charge.id )
             this.missing_tooths.push(element);
        }

      });

      // Add To Be Extracted Tooths
      e_ids.forEach(element => {
        if(element){
          var too = this.Tooth_Chart.filter(p=>p.tooth_number == element);
          if(too && too.length>0){
            var history = {
              date: charge.created,
              code: '',
              tooth_number: element,
              surfaces: '',
              pci: '',
              is_tobe_extracted:true,
              is_missing:false,
              charge_id:charge.id,
              history_from:history_from
            }
            too[0].history ? too[0].history.push(history) : too[0].history = [history];
          }
          else{
            var tooth  = new Tooth(new Surface(),new Surface(),new Surface(),new Surface(),new Surface());
            this.Tooth_Chart.push({
              tooth_number:element,
              Tooth : tooth,
              history : [{
                date: charge.created,
                code: '',
                tooth_number: element,
                surfaces: '',
                pci: '',
                is_tobe_extracted:true,
                is_missing:false,
                charge_id:charge.id,
                history_from:history_from
              }]
            });
          }
        }
      });
    }

  }

  mapProcedureLevelHistory(charge_id,history_from, chargeProcedure){

    if(chargeProcedure && chargeProcedure.length > 0){

      chargeProcedure.forEach(cpt => {
                  
        // Add procedural Tooths
        if(cpt.tooth_number_n_surfaces){
          var tooth_surface = cpt.tooth_number_n_surfaces;
          if(tooth_surface && tooth_surface.length>0)
          {
            if(tooth_surface[0]['tooth_number']){
              var history = {
                date: cpt.created,
                dos: cpt.dos,
                code: cpt.cpt_code,
                tooth_number: tooth_surface[0]['tooth_number'],
                surfaces: tooth_surface[0]['surfaces'].map(p=>p.title).join(','),
                pci: cpt.placement_status ? (cpt.placement_status == 'I' ? 'Initial Placement' : 'Replacement') : '',
                is_tobe_extracted:false,
                is_missing:false,
                charge_id:charge_id,
                history_from:history_from
              }
              this.fillToothChart(tooth_surface[0]['tooth_number'],tooth_surface[0]['surfaces'],false,history);
            }
          }
        }
        
  
        // Add Additional Tooths
        if(cpt.additional_tooth_number_n_surface){
          var additional_tooth = cpt.additional_tooth_number_n_surface;
          if(additional_tooth && additional_tooth.length>0){
            additional_tooth.forEach(element => {
              if(element.tooth_number){
                var history = {
                  date: cpt.created,
                  dos: cpt.dos,
                  code: cpt.cpt_code,
                  tooth_number: element.tooth_number,
                  surfaces: element.surfaces.map(p=>p.title).join(','),
                  pci: cpt.placement_status ? (cpt.placement_status == 'I' ? 'Initial Placement' : 'Replacement') : '',
                  is_tobe_extracted:false,
                  is_missing:false,
                  charge_id:charge_id,
                  history_from:history_from
                }
                this.fillToothChart(element.tooth_number,element.surfaces,false,history);
              }
            });
  
          }
        }
  
      });

    }
  }

  resetMissingTooth(){
    this.Tooth_Chart.forEach(element => {
      if(!element['Tooth']['is_history'])
          element['Tooth'].is_missing=false;
    });
  }

  resetTobeExtractedTooth(){
    this.Tooth_Chart.forEach(element => {
      if(!element['Tooth']['is_history'])
         element['Tooth'].is_tobe_extracted=false;
    });
  }

  resetChargeProcedeuresTooth(){
    // reset all other then history, only history will remain same.
    this.Tooth_Chart.forEach(element => {
        this.resetSurfaces(element['Tooth'],true); 
    });
  }

  resetChargeToothHistory(){
    // reset all history alse remain same
    this.Tooth_Chart.forEach(element => {
        this.resetSurfaces(element['Tooth'],false);
        element['history'] = [];
    });
  }

  resetSurfaces(tooth:Tooth,is_history_remain=true){
    if(is_history_remain){
      tooth.left_side.is_selected = tooth.left_side.is_history ? tooth.left_side.is_selected : false;
      tooth.right_side.is_selected = tooth.right_side.is_history ? tooth.right_side.is_selected : false;
      tooth.top_side.is_selected = tooth.top_side.is_history ? tooth.top_side.is_selected : false;
      tooth.bottom_side.is_selected = tooth.bottom_side.is_history ? tooth.bottom_side.is_selected : false;
      tooth.center_side.is_selected = tooth.center_side.is_history ? tooth.center_side.is_selected : false;
    }
    else{
      tooth.left_side.is_selected = tooth.left_side.is_history ? false : tooth.left_side.is_selected;
      tooth.right_side.is_selected = tooth.right_side.is_history ? false : tooth.right_side.is_selected;
      tooth.top_side.is_selected = tooth.top_side.is_history ? false : tooth.top_side.is_selected;
      tooth.bottom_side.is_selected = tooth.bottom_side.is_history ? false : tooth.bottom_side.is_selected;
      tooth.center_side.is_selected = tooth.center_side.is_history ? false : tooth.center_side.is_selected;
      tooth.left_side.is_history=false;
      tooth.right_side.is_history=false;
      tooth.top_side.is_history=false;
      tooth.bottom_side.is_history=false;
      tooth.center_side.is_history=false;
      tooth.is_history=false;
      tooth.is_missing = false;
      tooth.is_tobe_extracted = false;
      tooth.is_selected = false;
      tooth.is_history = false;
    }
       
  }

  MapChart(){

    setTimeout(() => {
      this.Tooth_Chart.forEach(tooth => {
      
        switch (tooth.tooth_number) {
          case '1':
            this.tooth_model.tooth_1 = tooth.Tooth;
            break;
          case '2':
            this.tooth_model.tooth_2 = tooth.Tooth;
            break;
          case '3':
            this.tooth_model.tooth_3 = tooth.Tooth;
            break;
          case '4':
            this.tooth_model.tooth_4 = tooth.Tooth;
            break;
          case '5':
            this.tooth_model.tooth_5 = tooth.Tooth;
            break;
          case '6':
            this.tooth_model.tooth_6 = tooth.Tooth;
            break;
          case '7':
            this.tooth_model.tooth_7 = tooth.Tooth;
            break;
          case '8':
            this.tooth_model.tooth_8 = tooth.Tooth;
            break;
          case '9':
            this.tooth_model.tooth_9 = tooth.Tooth;
            break;
          case '10':
            this.tooth_model.tooth_10 = tooth.Tooth;
            break;
          case '11':
            this.tooth_model.tooth_11 = tooth.Tooth;
            break;
          case '12':
            this.tooth_model.tooth_12 = tooth.Tooth;
            break;
          case '13':
            this.tooth_model.tooth_13 = tooth.Tooth;
            break;
          case '14':
            this.tooth_model.tooth_14 = tooth.Tooth;
            break;
          case '15':
            this.tooth_model.tooth_15 = tooth.Tooth;
            break;
          case '16':
            this.tooth_model.tooth_16 = tooth.Tooth;
            break;
          case '17':
            this.tooth_model.tooth_17 = tooth.Tooth;
            break;
          case '18':
            this.tooth_model.tooth_18 = tooth.Tooth;
            break;
          case '19':
            this.tooth_model.tooth_19 = tooth.Tooth;
            break;
          case '20':
            this.tooth_model.tooth_20 = tooth.Tooth;
            break;
          case '21':
            this.tooth_model.tooth_21 = tooth.Tooth;
            break;
          case '22':
            this.tooth_model.tooth_22 = tooth.Tooth;
            break;
          case '23':
            this.tooth_model.tooth_23 = tooth.Tooth;
            break;
          case '24':
            this.tooth_model.tooth_24 = tooth.Tooth;
            break;
          case '25':
            this.tooth_model.tooth_25 = tooth.Tooth;
            break;
          case '26':
            this.tooth_model.tooth_26 = tooth.Tooth;
            break;
          case '27':
            this.tooth_model.tooth_27 = tooth.Tooth;
            break;
          case '28':
            this.tooth_model.tooth_28 = tooth.Tooth;
            break;
          case '29':
            this.tooth_model.tooth_29 = tooth.Tooth;
            break;
          case '30':
            this.tooth_model.tooth_30 = tooth.Tooth;
            break;
          case '31':
            this.tooth_model.tooth_31 = tooth.Tooth;
            break;
          case '32':
            this.tooth_model.tooth_32 = tooth.Tooth;
            break;
          case 'A':
            this.tooth_model.tooth_A = tooth.Tooth;
            break;
          case 'B':
            this.tooth_model.tooth_B = tooth.Tooth;
            break;
          case 'C':
            this.tooth_model.tooth_C = tooth.Tooth;
            break;
          case 'D':
            this.tooth_model.tooth_D = tooth.Tooth;
            break;
          case 'E':
            this.tooth_model.tooth_E = tooth.Tooth;
            break;
          case 'F':
            this.tooth_model.tooth_F = tooth.Tooth;
            break;
          case 'G':
            this.tooth_model.tooth_G = tooth.Tooth;
            break;
          case 'H':
            this.tooth_model.tooth_H = tooth.Tooth;
            break;
          case 'I':
            this.tooth_model.tooth_I = tooth.Tooth;
            break;
          case 'J':
            this.tooth_model.tooth_J = tooth.Tooth;
            break;
          case 'K':
            this.tooth_model.tooth_K = tooth.Tooth;
            break;
          case 'L':
            this.tooth_model.tooth_L = tooth.Tooth;
            break;
          case 'M':
            this.tooth_model.tooth_M = tooth.Tooth;
            break;
          case 'N':
            this.tooth_model.tooth_N = tooth.Tooth;
            break;
          case 'O':
            this.tooth_model.tooth_O = tooth.Tooth;
            break;
          case 'P':
            this.tooth_model.tooth_P = tooth.Tooth;
            break;
          case 'Q':
            this.tooth_model.tooth_Q = tooth.Tooth;
            break;
          case 'R':
            this.tooth_model.tooth_R = tooth.Tooth;
            break;
          case 'S':
            this.tooth_model.tooth_S = tooth.Tooth;
            break;
          case 'T':
            this.tooth_model.tooth_T = tooth.Tooth;
            break;
                                      
        }
  
      });
    }, 20);
    
  }

  get getTooltip(){

    this.ToothHistory = [];
    this.ToothStatus = [];
    this.Tooth_Chart.forEach(element => {
      if(element.tooth_number == this.currentTooth){
        if(element['history'] && element['history'].length>0)
          this.ToothHistory = element['history'];
      }
    });

    // Filter Missing and to be Extracted Tooths
    this.ToothHistory.forEach(element => {
      if(this.ToothStatus.length==0){
        if(element.is_missing){
          this.ToothStatus.push({
            missing_date : element.date,
            extracted_date : null
          });
        }
        else if(element.is_tobe_extracted){
          this.ToothStatus.push({
            missing_date : null,
            extracted_date : element.date
          });
        }
      }else{
        if(element.is_missing){
          if(this.ToothStatus.filter(p=>p.missing_date==null).length==0){
            this.ToothStatus.push({
              missing_date : element.date,
              extracted_date : null
            })
          }else{
            var too = this.ToothStatus.filter(p=>p.missing_date == null);
            if(too && too.length>0){
              too[0]['missing_date'] = element.date;
            }
          }
        }
        else if(element.is_tobe_extracted){
          if(this.ToothStatus.filter(p=>p.extracted_date==null).length==0){
            this.ToothStatus.push({
              missing_date : null,
              extracted_date : element.date
            })
          }else{
            var too = this.ToothStatus.filter(p=>p.extracted_date == null);
            if(too && too.length>0){
              too[0]['extracted_date'] = element.date;
            }
          }
        }
      }

    });

    // Filter for only Procedure history
    this.ToothHistory = this.ToothHistory.filter(p=>p.is_missing == false && p.is_tobe_extracted == false);

    return this.currentTooth ? this.ToothHistory.filter(p=>p['tooth_number'] == this.currentTooth).length > 0 || this.ToothStatus.length > 0 : false;
  }

  mouseenter(tooth){
    this.currentTooth = tooth;
  }

}
