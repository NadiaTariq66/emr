import { Component, OnInit, Input, OnChanges, HostListener, OnDestroy, Renderer2 } from '@angular/core';
import { Subscription } from 'rxjs';
import { ShareDataService } from 'src/app/shared';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-patient-statement-invoice',
  templateUrl: './patient-statement-invoice.component.html',
  styleUrls: ['./patient-statement-invoice.component.css']
})
export class PatientStatementInvoiceComponent implements OnInit,OnChanges,OnDestroy {

  constructor(private shareData : ShareDataService,
    private renderer: Renderer2) { }
  @Input('patientAllStatements') patientAllStatements = null;
  color: string = '';
  header_font_color: string = '#ffffff';
  isLocationColInStatement:boolean=false;
  current_practice = localStorage.getItem('current_practice_id');
  header_font_size = '';
  table_font_size = '';
  ngOnInit() {
    this.subscribePatientStatementSettings();
  }
  ngOnChanges(evt){
     if(this.IS_SUMMIT_PRACTICE || this.current_practice == '102' || this.current_practice == '450'){
      this.isLocationColInStatement=true;
    }else{
      this.isLocationColInStatement=false;
    }
    if(this.patientAllStatements || ( evt && evt.patientAllStatements && evt.patientAllStatements.currentValue)){
      this.patientAllStatements.forEach(item => {
        item['billingChargeProcedure'] = [];
        item['procedureArr'] = [];
        item['firstPageProcedures'] = [];
        item['firstInsuranceList'] = [];
        item['remainingInsuranceList'] = [];
            for(let i=0;i<item['BillingCharge'].length;i++){
              for(let j=0;j<item['BillingCharge'][i]['BillingChargeProcedure'].length;j++){
                let cptRow = item['BillingCharge'][i]['BillingChargeProcedure'][j];
                if(!cptRow['location_name']){
                  cptRow['location_name'] = item['BillingCharge'][i]['location_name'];
                }

                cptRow['Adjustments'] = 
                (cptRow['insurance_adjustment'] ? cptRow['insurance_adjustment'] : 0)
                + (cptRow['patient_adjustment'] ? cptRow['patient_adjustment'] : 0);
          
                cptRow['Adjustments'] = parseFloat(cptRow['Adjustments']).toFixed(2);
                cptRow['visit_type'] = item['BillingCharge'][i]['visit_type'];
                cptRow['claim_no'] = item['BillingCharge'][i]['claim_no'];
                cptRow['provider_name'] = item['BillingCharge'][i]['provider_name'];
                cptRow['provider_suffix'] = item['BillingCharge'][i]['provider_suffix'] ? item['BillingCharge'][i]['provider_suffix'] : '';


                item['billingChargeProcedure'].push(cptRow);
                item['procedureArr'].push(cptRow);
              }
            }
            
          //CC-33960
          if(item['finance_charges'] && parseFloat(item['finance_charges'])>0){
            item['isFinanceCharges'] = true; // show that comes from archive.
          }
          else{
            if(localStorage.getItem('finance_charges') && parseFloat(localStorage.getItem('finance_charges'))>0
            && localStorage.getItem('print_count') && parseFloat(localStorage.getItem('print_count'))>0){
              var isAny = item['BillingCharge'].filter(p=>p.print_count>=parseFloat(localStorage.getItem('print_count')));
              if(isAny && isAny.length>0){
                item['isFinanceCharges'] = true;
                item['finance_charges'] = parseFloat(localStorage.getItem('finance_charges')).toFixed(2);
              }
            }
          }
          if(!item['is_finance_charges_added']){
            item['is_finance_charges_added'] = false;
            item['amount_to_pay_label'] = item['amount_to_pay']; // to show with out sum of finance charges
          }

          if(item['isFinanceCharges'] && !item['is_finance_charges_added']){
            // sum in footer due amount own amount.
            item['amount_to_pay'] = (parseFloat(item['amount_to_pay']) + parseFloat(item['finance_charges'])).toFixed(2);
            item['is_finance_charges_added'] = true;
          }
          
          

          // var printPageLimit = 0;
          // item['procedureArr'] = [];
          // if(!this.isLocationColInStatement){
          //     if(item['billingChargeProcedure'].length<=13){
          //       printPageLimit = item['billingChargeProcedure'].length;
          //       item['procedureArr'][0] = [];
          
          //     }else if(item['billingChargeProcedure'].length>13){
          //       printPageLimit = 25;
          //       item['procedureArr'][0] = [];
          
          //     }else if(item.billingChargeProcedure.length>25){
          //       printPageLimit = 32;
          //       item['procedureArr'][0] = [];
          //     }
          // }else{
          //     if(item['billingChargeProcedure'].length<=9){
          //       printPageLimit = item['billingChargeProcedure'].length;
          //       item['procedureArr'][0] = [];
          
          //     }else if(item['billingChargeProcedure'].length>9){
          //       printPageLimit = 17;
          //       item['procedureArr'][0] = [];
          
          //     }else if(item.billingChargeProcedure.length>17){
          //       printPageLimit = 22;
          //       item['procedureArr'][0] = [];
          //     }
          // }
          // let count = 1;
          // let page = 0;
          // let arr = [];
          // let usedCodesCount = 0;
          // item['procedureArr'] = [];
          // for(let i=0;i<item.billingChargeProcedure.length;i++){
      
          //   // sum of Adjustments
          //   item.billingChargeProcedure[i]['Adjustments'] = 
          //   (item.billingChargeProcedure[i]['insurance_adjustment'] ? item.billingChargeProcedure[i]['insurance_adjustment'] : 0)
          // + (item.billingChargeProcedure[i]['patient_adjustment'] ? item.billingChargeProcedure[i]['patient_adjustment'] : 0);
      
          // item.billingChargeProcedure[i]['Adjustments'] = parseFloat(item.billingChargeProcedure[i]['Adjustments']).toFixed(2);
      
          //   if(item.billingChargeProcedure.length<=printPageLimit){
          //     item['procedureArr'][0].push(item.billingChargeProcedure[i]);
      
          //   }else{
          //     arr.push(item.billingChargeProcedure[i]);
          //     if((item.billingChargeProcedure.length-usedCodesCount)<=printPageLimit){
          //       item['procedureArr'][page].push(item.billingChargeProcedure[i]);
          //     }
          //     if(count==printPageLimit){
          //       if(item['procedureArr'][page]){
          //         item['procedureArr'][page] = arr;
          //       }else{
          //         let newArr = [];
          //         item['procedureArr'][page] = newArr;
          //         item['procedureArr'][page] = arr;
        
          //       }
          //       usedCodesCount = usedCodesCount + count;
          //       count = 0;
          //       page++;
          //       arr = [];
          //       item['procedureArr'][page] = [];
          //       if(!this.isLocationColInStatement){
          //           if((item['billingChargeProcedure'].length - usedCodesCount)<=11){
          //             printPageLimit = 11;
          //           }else if((item['billingChargeProcedure'].length - usedCodesCount)>25){
          //             printPageLimit = 32;
          //           }else if((item['billingChargeProcedure'].length - usedCodesCount)>11){
          //             printPageLimit = 25;
          //           }
          //       }else{
          //           if((item['billingChargeProcedure'].length - usedCodesCount)<=9){
          //             printPageLimit = 9;
          //           }else if((item['billingChargeProcedure'].length - usedCodesCount)>17){
          //             printPageLimit = 22;
          //           }else if((item['billingChargeProcedure'].length - usedCodesCount)>9){
          //             printPageLimit = 17;
          //           }
          //       }
          //     }
        
          //     count++
          //   }
           
          // }
         
          // if(item['procedureArr'].length>0 && item['procedureArr'][page].length==0){
          //   item['procedureArr'].splice(page,1);
          // }
          let firstPageLimit = 8;
          if(this.current_practice == '102' || this.current_practice == '450'){
            firstPageLimit = 2;
          }
          if(item['billingChargeProcedure'].length <= firstPageLimit){
            item['firstPageProcedures'] = item['procedureArr'].slice();
            item['procedureArr'] = []
          }else{
            let temp_count = 0;
            while(temp_count<firstPageLimit){
              item['firstPageProcedures'].push(item['procedureArr'].shift());
              temp_count++;
            }
          }

          item['remainingInsuranceList'] = item['insurance_data'].slice(); // Create a copy of insurance_data
          item['insuranceList'] = item['insurance_data'].slice(); // Create another copy for insuranceList
          item['firstInsuranceList'] = []; // Initialize an empty array for firstInsuranceList

          if(item['insurance_data'].length <= 8){
              item['firstInsuranceList'] = item['remainingInsuranceList'].slice(); // Copy the data to firstInsuranceList
              item['remainingInsuranceList'] = []; // Clear remainingInsuranceList
          }else{
              let temp_count = 0;
              while(temp_count < 8){
                  item['firstInsuranceList'].push(item['remainingInsuranceList'].shift()); // Move first 8 items to firstInsuranceList
                  temp_count++;
              }
          }
          console.log('firstPageProcedures:',item['firstPageProcedures']);
          console.log('pA:',item['procedureArr']);
      });
    }
  }
  ngOnDestroy(): void {
    if(this.patientStatementSettingsSubscription){
      this.patientStatementSettingsSubscription.unsubscribe();
    }
  }
  trimCPTCodeDescription(description : string){
    const regex = /(.*)( \d+ min(ute)?(s)?)/;
    const match = description.match(regex);

    if (match && match[1]) {
      const result = match[1];
      return result + '...'; // Output: "ABC dewdew dewde "
    } else {
      if(description && description.length>=40){
        return description.substr(0,40) + '...';
      }else{
        return description;
      }
    }
    

  }
  patientStatementSettingsSubscription : Subscription;
  subscribePatientStatementSettings(){
    this.patientStatementSettingsSubscription = this.shareData.patientStatementSettings$.subscribe(settings=>{
      console.log("Settings:",settings);
      this.color = (settings && settings['color'])? settings['color'] : '';
      this.header_font_size = (settings && settings['header_font_size'] && this.current_practice == '165')? (settings['header_font_size'] + 'px') : '';
      this.table_font_size = (settings && settings['font_size'] && this.current_practice == '165')? (settings['font_size'] + 'px') : '';
      this.header_font_color = (settings && settings['header_font_color'])? (settings['header_font_color']) : '#ffffff';
      console.log(" Head:",this.header_font_size);
      console.log(" table_font_size:",this.table_font_size);

    });
  }
  get IS_SUMMIT_PRACTICE(){
    if(((environment.name == 'local' || environment.name == 'production') && (this.current_practice=='204' || this.current_practice=='449' || this.current_practice=='686'))){
      return true;
    }else{
      return false;
    }
  }

}
