export interface Demographics {
    title : string;
    fname : string;
    mname : string;
    lname : string;
    first_name : string;
    middle_name : string;
    last_name : string;
    previous_fname : string,
    previous_lname : string,
    suffix : string;
    sex : string;
    gender : string;
    gender_identity : string;
    gender_identity_displayfield : string;
    sexual_orientation : string;
    sexual_orientation_displayfield : string;
    sexual_orientation_title :string;
    ss : String; //SSN  Number,
    full_ssn : String,
    DOB : string;
    marital_status : String;
    language: String;
    language_title: String;
    race: String;
    race_title: String;
    ethnicity: String;
    ethnicity_title: String;
    chart_number:String;
    default_location:String;
    mothersname:String;
    mother_lname:String;
    street:String;
    street2:String;
    city:String;
    state:String;
    country : String;
    postal_code : String;
    phone_home   : String;
    phone_biz  : String;
    phone_biz_ext    : String;
    phone_cell : String;
    fax : String;
    referral_source : String;
    email : String;
    is_active : String,
    pcp_type : String,
    CareProvider : {
        primary_care : String;
        primary_care_name : String;
        referring_care:String;
        referring_care_name:String;
        rendering_care: String;
        rendering_care_name: String;
    },
    sex_assigned_at_birth : String,
    education_id: string,
    occupation_id: string
    

};