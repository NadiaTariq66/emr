import { formatDate } from "@angular/common";
import { FormControl, ValidatorFn, AbstractControl } from "@angular/forms";
export function npiValidator(control: FormControl) {
    let val = control.value; 
    let npiVal='';
    if(val){
        npiVal = val.replace(/[^0-9]/g,'');
    }else{
        return;
    }
    if (npiVal.length != 10){
        return  {
            minLength: {
                requiredLength : 10
            }
        }
    }else{
        var tmp, sum, i, j;
        i = val.length;
        if ((i == 15) && (val.indexOf("80840", 0, 5) == 0)){
            sum = 0;
        }
        else if (i == 10){
            sum = 24;
        }
        else{
            return  {
                    pattern: {
                        invalid : true
                    }
                }
        }
        j = 0;
        while (i != 0) {
            tmp = val.charCodeAt(i - 1) - '0'.charCodeAt(0);
            if ((j++ % 2) != 0) {
                if ((tmp <<= 1) > 9) {
                    tmp -= 10;
                    tmp++;
                }
            }
            sum += tmp;
            i--;
        }
        if ((sum % 10) == 0)
            return null;
        else{
            return  {
                pattern: {
                    invalid : true
                }
            }
        }   
    }
  }

export function NoWhitespaceValidator(): ValidatorFn {

    return (control: AbstractControl): { [key: string]: any } => {
    // messy but you get the idea
    if(typeof control.value=='string'){
    let isWhitespace = (control.value || '').trim().length === 0;
    let isValid = !isWhitespace;
    return isValid ? null : { required : true }
    // 'whitespace': 'value is only whitespace'
    }


    };
}

export function UniqueProcedureChargeValidator(): ValidatorFn {
    return (control: AbstractControl): { [key: string]: any } => {
        var cptChargeArr = control.value;
        for(let key in cptChargeArr){

        }

        return null;

    }

}

//This validator is for multi selected field 
//to validate no of values of a field
export function MaxArrayLength(maxLength): ValidatorFn {
    return (control: AbstractControl): { [key: string]: any } => {
        if(typeof control.value=='object'){
            let isValid = control.value?(control.value.length > maxLength ? false : true) : true;
            return isValid ? null : { 'maxArrayLength': 'Max. array length must be ' + maxLength }
        }
    };
}

//This validator is for multi selected field 
//to validate no of values of a field
export function MinArrayLength(minLength): ValidatorFn {
    return (control: AbstractControl): { [key: string]: any } => {
        if(typeof control.value=='object'){
            let isValid = control.value?(control.value.length < minLength ? false : true) : true;
            return isValid ? null : { 'minArrayLength': 'Min. length must be ' + minLength }
        }
    };
}

export function effectiveDatesValidator(dos_date_start,dos_date_end): ValidatorFn {

    return (control: AbstractControl): { [key: string]: any } => {
        if(control.value && control.value.effective_start_date && control.value.effective_end_date) {
            if(control.value.effective_end_date == '0000-00-00' ? dos_date_start >= formatDate(control.value.effective_start_date,'yyyy-MM-dd','en_US')
                : (dos_date_start >= formatDate(control.value.effective_start_date,'yyyy-MM-dd','en_US') && dos_date_end <= formatDate(control.value.effective_end_date,'yyyy-MM-dd','en_US'))) {
                return null;
            }else{
                return {invalidEffectiveDates: true};
            }
        }
        return null;

    };
}
export function checkICD10CodeValidity(): ValidatorFn {

    return (control: AbstractControl): { [key: string]: any } => {
        if(control.value) {
            let practice_id = localStorage.getItem("current_practice_id");
            let icd10_code = control.value['code']? control.value['code'] : control.value['icd10_code']? control.value['icd10_code'] : '';
            let name : string = control.value['name']? control.value['name'] : '';
            if (icd10_code && (icd10_code.indexOf(' ') !== -1 || icd10_code.length > 8)) {
                return {invalidICDCode: true};
            }
            // else if(practice_id == '165' && name && name.toLowerCase().indexOf("unspecified")>-1){
            //     return {invalidUnspecifiedICDCode: true};
            // }
            else{
                return null;
            }
        }
        return null;
    };
}

export function externalCauseOfInjuryDiagnosisValidation(): ValidatorFn {

    return (control: AbstractControl): { [key: string]: any } => {
        let icd10_code;
        if(control.value){
            icd10_code = control.value['code']?control.value['code']:(control.value['icd10_code']?control.value['icd10_code']:'');      
            if (!/^[vVwWxXyYzZ]/.test(icd10_code)) {
             return {invalidStart:true}
            }else{
             return null;
            }
        }
        return null;
    }
}
export function invalidCptValidator(cptObj,paymentObj): ValidatorFn {

    return (control: AbstractControl): { [key: string]: any } => {
        let isIdExistInPayment=false;
        if(cptObj && cptObj.id){
          for (const payment of paymentObj['billingChargePayment']) {
            const procedureIDs = payment.BillingChargePaymentsDetails.map(proc => proc.billing_charge_procedure_id);
              if (procedureIDs.includes(cptObj.id)) {
                  isIdExistInPayment=true;
                  break;
              }
            }
        }
        if(cptObj && !isIdExistInPayment && control.value) {
            return {invalidCptValidator: true};
        }else{
            return null;
        }
    };
    
}
export function checkICD10CodeRangeValidity(): ValidatorFn {

    return (control: AbstractControl): { [key: string]: any } => {
        if(control.value) {
            const icd10Ranges = [
                ['V00', 'V99'],
                ['W00', 'W74'],
                ['W85', 'W99'],
                ['X00', 'X08'],
                ['X10', 'X19'],
                ['X30', 'X39'],
                ['X50', 'X50'],
                ['X52', 'X58'],
                ['X71', 'X83'],
                ['X92', 'X99'],
                ['Y00', 'Y09'],
                ['Y21', 'Y33'],
                ['Y35', 'Y38'],
                ['Y62', 'Y84'],
                ['Y90', 'Y99'],
            ];
            let primaryICDCode = control.value['code']? control.value['code'] : control.value['icd10_code']? control.value['icd10_code'] : '';
            primaryICDCode = primaryICDCode.substring(0,3);
            let invalidCodeExist = false;
            for (const range of icd10Ranges) {
                if (primaryICDCode >= range[0] && primaryICDCode <= range[1]) {
                    invalidCodeExist = true;
                    break;
                }
            }
            if (invalidCodeExist) {
                return {invalidICDCodeRange: true};
            }else{
                return null;
            }
        }
        return null;
    };
}
export function checkPrimaryICDCodeValidity(list,isControlValidator=true,primary_icd_code=null): any{
    const excludedPracticeIds = [165, 204, 449, 686, 117, 1820, 1904, 450, 960, 1242, 1238];
    const practice_id = Number(localStorage.getItem('current_practice_id'));

    // If practice_id is in excluded list, skip validation
    if (excludedPracticeIds.includes(practice_id)) {
        return isControlValidator ? () => null : false;
    }

    if(!isControlValidator){
        let non_primary_icd_exist = false;
        if(primary_icd_code){
            for(let i=0;i<list.length;i++){
                if(list[i]['option_id'] == primary_icd_code){
                    non_primary_icd_exist = true;
                    break;
                }
            }
        }
        return non_primary_icd_exist;
    }else{
        return (control: AbstractControl): { [key: string]: any } => {
            if(control.value) {
                
                let primary_icd_code = control.value['code']? control.value['code'] : control.value['icd10_code']? control.value['icd10_code'] : '';
                let non_primary_icd_exist = false;
                for(let i=0;i<list.length;i++){
                    if(list[i]['option_id'] == primary_icd_code){
                        non_primary_icd_exist = true;
                        break;
                    }
                }
                if (non_primary_icd_exist) {
                    return {invalidPrimaryICDCode: true};
                }else{
                    return null;
                }
            }
            return null;
        };
    }
}
export function maxChargeValidator(max: number): ValidatorFn {
  return (control: AbstractControl): { [key: string]: any } => {
    if (control.value != null && control.value !== '' && +control.value > max) {
      return { maxCharge: true };
    }
    return null;
  };
}

