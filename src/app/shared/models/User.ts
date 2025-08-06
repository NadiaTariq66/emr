import { Practice } from "./Practice";

export class User {
    id: string;
    email: string;
    active : boolean;
    is_admin : string;
    fname : string;
    lname : string;
    phone : number;
    uuid : string;
    token : string;
    practice : Practice;
    user_type : string = '';
    is_practice_admin : string;
    user_type_title: string = '';
    is_billing_disable : boolean = false;

  }