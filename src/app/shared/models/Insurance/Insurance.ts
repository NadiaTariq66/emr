export class Insurance{
    constructor(
        public id : string,
        public date : string,
        public expiry_date : string,
        public group_name : string,
        public group_number : string,
        public active : boolean,
        public is_default : boolean,
        public pid : string,
        public plan_name : string,
        public policy_number : string,
        public priority : string,
        public provider : string,
        public provider_name : string,
        public subscriber_relationship : string,
        public type : string,
        public type_ordinal : string,
        public subscriber_relationship_title : string,
        public subscriber_policy_number : string,
        public financial_class : string,
        public plan_type : string,
        public plan_type_name : string
    ){}
}