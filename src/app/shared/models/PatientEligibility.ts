export class PatientEligibility {
  constructor(
    public id:string,
    public  comments: string,
    public control_number : string,
    public copay : string,
    public created : string,
    public created_by : string,
    public  deductible:string,
    public dos:string,
    public eq_service:string,
    public insurance_plan_name:string,
    public patient_name:string,
    public provider_name:string,
    public status:string,
    public insurance_type:string,
    public type_name:string = '',
    public policy_no:string = '',
    public eligibility_status:string = '',
    public insurance_plan_type:string = '',
    public full_name:string,
    public cpts:string,
  ){}
  }
