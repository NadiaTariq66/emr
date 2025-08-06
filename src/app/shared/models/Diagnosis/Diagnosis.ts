export class Diagnosis {
    constructor(
        public created: string = "",
        public created_by:string = "",
        public effective_end_date: string = null,
        public effective_start_date:string = null,
        public icd10_code: string = "",
        public icd10_long_description: string = "",
        public icd10_short_description: string = "",
        public id: string = "",
        public is_active: string = "true",
        public is_icd10: string = "",
        public updated:string = "",
        public updated_by: string = ""
    ){}

    }
  
 