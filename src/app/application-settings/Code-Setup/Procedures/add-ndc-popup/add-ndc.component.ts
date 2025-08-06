

import { Component, OnInit, Input, Output, EventEmitter } from "@angular/core";
import { FormBuilder, Validators } from "@angular/forms";
import { CommonService, ShareDataService, SettingService } from "src/app/shared";
import { ToastrService } from "ngx-toastr";
import { NgbModal, NgbModalRef } from "@ng-bootstrap/ng-bootstrap";
import { NDC } from "src/app/shared/models/Procedure/Ndc";



@Component({
    selector: 'add-ndc',
    templateUrl: './add-ndc.component.html',
    styleUrls: ['./add-ndc.component.html']
  })
  export class AddNDCComponent implements OnInit {

    modalRef: NgbModalRef;
    ndcFormSubmitted = false;
    
     @Input() procedureID : string;
     @Input() ndcID : string;
     @Input() ndcType : string;
     measurementUnitList = [];
    @Output() ndcAdded = new EventEmitter<any>();

    
    constructor(
        private formBuilder : FormBuilder,
        private toasterService : ToastrService,
        private modalService : NgbModal,
        private commonService : CommonService,
        private shareData : ShareDataService,
        private settingService : SettingService

    ){}
    ngOnInit(){
    }
  
    
    ndcForm = this.formBuilder.group({
        id : ['',[]],
        cpt_code_id : ['',[]],
        ndc_code : ['',[Validators.required]],
        ndc_code_id : ['',[]],
        ndc_measurement_id : ['',[Validators.required]],
        ndc_unit : ['' , []],
        proprietary_name : [{value : '',disabled : true} , []],
        generic_name : [{value : '',disabled : true} , []],
      
    })
    get form(){
      return this.ndcForm.controls;
    }
    beforeSavingNDC(obj){
      if(obj.ndc_code){
        if(obj.ndc_code['id']){
          obj.ndc_code_id = obj.ndc_code['id'];

        }
      }
    }
    saveNDC(obj){
        this.ndcFormSubmitted = true;
    
        if(this.ndcForm.valid){
          console.log('NDC:',this.ndcForm.value);
          this.shareData.showHideLoader('show');
          var ndc = Object.assign({},this.ndcForm.value);
          this.beforeSavingNDC(ndc);
          this.settingService.saveNDC(ndc).subscribe(res=>{
            var response = res['response'];
            if(response.code==0){
              this.shareData.showHideLoader('hide');

              this.ndcFormSubmitted = false;
              this.toasterService.success(response.msg);
              this.modalRef.close();
              this.ndcAdded.emit(this.procedureID);

            }else{
              this.shareData.showHideLoader('hide');
              this.toasterService.error(response.msg);

            }
          },err=>{
            this.shareData.showHideLoader('hide');
            this.toasterService.error(err.message);

          });
         
        }else{
          console.log('Add NDC Value:',this.ndcForm.value);
        }
      }
      openNDCPopup(popRef){
        if(this.ndcID){
          console.log('Edit NDC id :',this.ndcID);
          var newNDCObj = new NDC();
          this.ndcForm.patchValue(newNDCObj);
          this.ndcForm.get('ndc_code').disable();
          this.getDefaultUnitList();
          this.shareData.showHideLoader('show');

          this.modalRef = this.modalService.open(popRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false})
          var paramObj = {
            params : {
              id : this.ndcID
            }
          }
          this.settingService.getCPTNDCData(paramObj).subscribe(res=>{
            var response = res['response'];
            if(response.code==0){
              this.shareData.showHideLoader('hide');

              if(response.data){
                var data = response.data;
                newNDCObj = new NDC(
                  data.cpt_code_id,
                  data.generic_name,
                  data.id,
                  data.ndc_code,
                  data.ndc_code_id,
                  data.ndc_measurement_id,
                  data.ndc_unit,
                  data.proprietary_name,
                );
                this.ndcForm.patchValue(newNDCObj);
                
              }

            }else{
              this.shareData.showHideLoader('hide');
              this.toasterService.error(response.msg);


            }
          },err=>{
            this.shareData.showHideLoader('hide');
            this.toasterService.error(err.message);


          });
        }else if(this.procedureID!='' && this.procedureID!=null){

          this.ndcFormSubmitted = false;
          this.ndcForm.reset('');
          var ndcObj = new NDC(
            this.procedureID,
          );
          this.ndcForm.patchValue(ndcObj);
          this.getDefaultUnitList();

          this.modalRef = this.modalService.open(popRef,{ariaLabelledBy: 'modal-basic-title' , backdrop : 'static' , keyboard : false})
        }
      }
      getDefaultUnitList(){
        var paramObj = {params : {cache : true}};

        this.settingService.getMeasurementCodeList(paramObj).subscribe(res=>{
          var response = res['response'];
          if(response.code==0){
            this.measurementUnitList = response.data;
          }else if(response.code==-1){
          this.toasterService.error(response.msg);

          }
        },err=>{
          this.toasterService.error(err.message);
        })
      
      }
      

    selectedDrug(event)
    {
      if(event && event.obj)
      {
        this.form.proprietary_name.setValue(event.obj.proprietary_name);
        this.form.generic_name.setValue(event.obj.generic_name);
      }
    }
          
  }