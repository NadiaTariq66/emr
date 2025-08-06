import { FormControl, FormGroup, ValidatorFn, AbstractControl } from "@angular/forms";

export function groupValidator(form: FormGroup) { 
    let val;
    let hasError = true;
    Object.keys(form.controls).forEach(key => {
      val = form.get(key).value;
      if(val && val != ''){
        hasError = false;
      }
    });
    return hasError?{required: true}:null;
  }


  