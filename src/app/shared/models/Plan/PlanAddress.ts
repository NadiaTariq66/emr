export class PlanAddress {
    constructor(    
        public id: string = '',
        public company_id: string = '',
        public contact_person: string = '',
        public country: string = '',
        public email: string = '',
        public city: string = '',
        public line1: string = '',
        public line2: string = '',
        public phone:any = { home : '', mobile : '',work : '',fax : ''},
        public state: string = null,
        public zip: string = '',
        public active = true,
    ){}

    }
  