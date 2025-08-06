export class EligibilityBenifit {
    constructor(
        public amount_quantity : string ,
        public benefit_date : string ,
        public coverage_level_code : string ,
        //public identification_code_qualifier : string ,
        public description : string,
        public insurance_type : string ,
        public in_plan_network_indicator : string ,
        public procedure_code : string ,
        public service_types : string ,
        public authorization : string ,
        public message : any ,
        public payer_name : any ,
    ){}

    }
  