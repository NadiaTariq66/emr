export class AdvancePayment {
    constructor(
        public id: string =  "",
        public ledger_account_id :  string =  "",
        public  amount_paid_credit: string =  "0",
        public  amount_paid_debit:  string =  "",
        public  amount  :  string =  "",
        public  balance: string =  "0",
        public bank :  string =  "",
        // // // billing_charge_id :  string =  "",,
        public  card_expiry_date:string =null,
        public  card_number :  string =  "",
        public  card_type_id :  string =  "",
        // // charge_id: "0",
        public  check_date:string =  null,
        public check_number :  string =  "",
        public comments :  string =  "",
        public  expiry_date :  string =  "",
        public  is_active:string = "true",
        public  paid:boolean =  false,
        public  paid_payments :  string =  "",
        public  parent_id :  string =  "",
        public  patient_name :  string =  "",
        // // public patient_payments: Array<any> =  [],
        public payment_date: any =null,
        public payment_type_id: string =  "1",
        public pid :  string =  "",
        
    ){}

}