import { InsuranceAddress } from "./Insurance_Address";

export class insuranceCompany{
    constructor(
        public Address : Array<InsuranceAddress> = [],
        public active : boolean=false,
        public alt_cms_id : string="",
        public attn : string="",
        public billing_provider_id : string="",
        public category : string="",
        public claim_indicator : string="",
        public claim_indicator_title : string="",
        public cms_id : string="",
        public freeb_type : string="",
        public cob_claims : boolean = false,
        public id : string="",
        public name : string="",
        public payer_id : string="",
        public payer_name : string="",
        public rendering_provider_id : string="",
        public required_rendering : boolean = false,
        public service_location_id : boolean = false,
        public x12_default_partner_id : boolean = false,
        public x12_receiver_id : boolean = false,
        public plan_type : string = '',

    ){}
}