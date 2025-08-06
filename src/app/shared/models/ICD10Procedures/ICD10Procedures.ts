export class ICD10Procedures {
    constructor(
        public created: string = "",
        public created_by:string = "",
        public effective_end_date: string = null,
        public effective_start_date:string = null,
        public code: string = "",
        public description: string = "",
        public alternate_description: string = "",
        public id: string = "",
        public is_active: string = "true",
        public is_icd10: string = "",
        public updated:string = "",
        public updated_by: string = ""
    ){}

    }