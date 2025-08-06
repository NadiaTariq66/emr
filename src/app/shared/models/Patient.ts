export class Patient {
    name: string;
    full_name : string;
    pid : string;
    sex : string;
    notifications : number;
    medicare_id:string;
    medicare_enrollment_date:string;
    last_awv_encounter_id:string;
    is_billed:string;
    is_active:string;
    is_hospice:boolean;
    is_homehealth:boolean;
    file:string;
    dob:string;
    billing_time:number;
    awv_subsequent_date:string;
    awv_welcome_date:string;
    awv_initial_date:string;
    age:string;
    mimeType:string;
    MRN:string;
    self_pay : string;
    rendering_id : string;
    rendering_name : string;
    hospice_organization : Object = null;

  }