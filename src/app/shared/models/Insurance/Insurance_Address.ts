export class InsuranceAddress{
    constructor(
        public id : string="",
        public foriegn_id : string="",
        public address_text : string=null,
        public country : string="",
        public city : string="",
        public state : string="",
        public line1 : string="",
        public line2 : string="",
        public email : string="",
        public contact_person : string="",
        public plus_four : string="",
        public phone : string="",
        public zip : string="",
        public home : string="",
        public mobile : string="",
        public work : string="",
    ){}
}