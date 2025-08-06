import { ClaimAdjustments } from "./ClaimAdjustments";
import { ChargeProcedurePayment } from "./ChargeProcedurePayment";

export class EOBDetail {
    constructor(
        public payer_name :string = "",
        public payer_address1 :string = "",
        public payer_address2 :string = "",
        public payer_city :string = "",
        public payer_country_code :string = "",
        public payer_state :string = "",
        public payee_name :string = "",
        public payee_address1 :string = "",
        public payee_address2 :string = "",
        public payee_city :string = "",
        public payee_country_code :string = "",
        public payee_state :string = "",
        public provider_number :string = "",
        public cheque_date :string = "",
        public cheque_no :string = "",
        public payment_batch_id :string = "",
        public batch_number :string = "",
        public check_amount :string = "",
        public check_unpaid_amount :string = "",
        public claimList:Array<ERAClaim> = [],

        public total_no_claims :number = 0,
        public total_billed_amt :any =0.0,
        public total_allowed_amt :any =0.0,
        public total_deductables_amt :any =0.0,
        public total_co_insurance_amt :any =0.0,
        public total_others_amt :any =0.0, //Total CARC-AMT
        public total_provider_paid_amt:any =0.0, //PROV PD AMT
        public total_provider_amt:any =0.0, //PROV ADJ AMT
        public glossary :any = [],
        
    ){}
}

export class ERAClaim {
    constructor(
        
        public claim_id :string = "",
        public billing_claim_id :string = "",
        public billing_charge_id :string = "",
        public patient_name :string = "", //ERA_ClaimNM1 row QC Firstname Lastname
        public identification_code_qualifier :string = "",// ERA_ClaimNM1 row QC (EntityTypeQualifier column) for HIC
        public identification_code :string = "",// ERA_ClaimNM1 row QC (EntityIdentifierCode column) for HIC
        public acc :string = "", //PatientControlNumber  (ERA Claim Table )
        public icn :string = "", //PayerClaimControlNumber (ERA Claim Table )
        public ags :string = "",  // ERA_Provider_Summary if AssignedNumber is 0 or empty then NO(N) else YES(Y)
        public moa :string = "", // (ERA Claim Table )
        public procedureList:Array<ERAClaimProcedure> = [],
        public chargeProcedurePayment:Array<ChargeProcedurePayment> = [],
        public patient_responsibility:string ="", // CLP05 PatientResponsibilityAmount (ERA Claim Table )
        public cntl:string ="", //Reference IDQualifier = 6R (ReferenceID as value) (ERA_ClaimIdentification) no need to show
        public cross_over:boolean =false, // EntityIdentifierCode (TT) if TT then true else false () (ERA_ClaimNM1)
        public cross_over_to:string ="", // EntityIdentifierCode (TT) then EntityTypeQualifier  will be the value (ERA_ClaimNM1)
        public interest_amount:any =0.0, // ERA_ClaimSupplementAMT With Code I 
        public total_billed:any =0.0,
        public total_allowed:any =0.0,
        public total_deductables:any =0.0,
        public total_co_insurance:any =0.0,
        public total_writeOff:any =0.0,
        public total_others:any =0.0,
        public total_provider_paid:any =0.0,
        public payment_type_id:any ='',
        public payment_type:any ='',

        public insurance_id :string = "",
        public plan_id :string = "",
        public plan_name :string = "",
        public payment_by:any ='',
        public responsible_party:any ='',

        public next_responsible_insurance_id :string = "",
        public next_responsible_plan_id :string = "",
        public next_responsible_plan_name :string = "",
        public next_responsible_party :string = "",
        public is_enable :boolean = true,
        public cross_over_name : any = '',
        public full_name :string = "",
        
        
    ){}
}

export class ERAClaimProcedure {
    constructor(
        public procedure_id:any = "",
        public procedure_charge_id:any = "",
        public rendering_provider_name :string = "",
        public dos :string = "",
        public pos :string = "",
        public nos :string = "", // UnitsofServicePaidCount in table ERA_Procedure 
        public cpt :string = "",
        public modifiers :string = "",
        public billed :any =0.0,
        public allowed :any =0.0,// AMT ERA_ProcedureSupplementAMT with B6
        public late_filling_reduction :any =0.0, // AMT ERA_ProcedureSupplementAMT with KH
        public deductables :any =0.0,
        public co_insurance:any = "",
        public copay:any="",
        public writeOff:any="",
        public other_writeOffs:Array<ClaimAdjustments> = [],
        public other_transfers:Array<ClaimAdjustments> = [],
        public provider_paid_amount:any = "",
        public rem:any = "", // RemarkCodeQualifier will be HE in table ERA_ProcedureRemarkCode
        public era_errors :string = "",
        public is_denied :boolean = false,
        public writeOffPR:any="",
        public expected_fee :string = "",
        // Payment by is other Then Primary and  Group Code = CO Resaon Code = 23 or 22 Ignore while payment Posting.
    
        //patient_responsibility should be equal to deductables + co_insurance + copay
        //POS
        // 1- ERA_ProcedureIdentification Table If IDQualifier = LU then ReferenceID will be POS
        // pre 2- If not found in ERA_ProcedureIdentification
        // 2- ERA_Claim Table FacilityTypeCode will be POS
        // pre 3- If not found in ERA_ProcedureIdentification
        // 3- ERA_ProviderSummary Table FacilityTypeCode will be POS
        // If not found then POS will be empty
        
        
    ){}

}