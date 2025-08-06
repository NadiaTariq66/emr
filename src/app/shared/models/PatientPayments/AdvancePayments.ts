export class AdvancePayments {
    constructor(
        public id :string = "",
        public payment_date :string = "",
        public advances :string = "",
        public allocated :string = "",
        public unapplied :string = "",
        public unapplied_text :string = "",
        public dos :string = "",
        public appointment_date :string = "",
        public patient_name :string = "",
        public is_copay:boolean = false,
        public appointment_id:string = "",
        public charge_id:string = "",
        public encounter_date :string = ""
    ){}

}