import { EligibilityBenifit } from "./EligibilityBenifit";

export interface OtherBenifits {
   active_coverage : Array<EligibilityBenifit>
   benifit_description : Array<EligibilityBenifit>
   co_insurance : Array<EligibilityBenifit>
   co_payment : Array<EligibilityBenifit>
   deductible : Array<EligibilityBenifit>
   exclusion : Array<EligibilityBenifit>
   health_care_facility : Array<EligibilityBenifit>
   inactive : Array<EligibilityBenifit>
   limitation : Array<EligibilityBenifit>
   non_covered : Array<EligibilityBenifit>
   reserve : Array<EligibilityBenifit>
   additional_payer : Array<EligibilityBenifit>
    

};