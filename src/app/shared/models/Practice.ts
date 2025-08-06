import { Location } from "./Location/Location";

export interface Practice {
    id: string;
    name : string;
    practice_type_id : string;
    specialty : string;
    address1 : string;
    contact_email : string;
    city : string;
    state : string;
    country : string;
    contact_phone : string;
    locations : Array<Location>;
    is_scan_insurance_card_enabled: boolean,
    is_billing : boolean,
    is_dental : boolean,
    enable_esuperbill_review : boolean,
    is_financial_class : boolean,
    is_institutional : boolean,
    is_servicing_provider : boolean,
  }