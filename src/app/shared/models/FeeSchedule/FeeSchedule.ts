export class FeeSchedule {
    constructor(
        public id: string = "",
        public location_id:string = "",
        public plan_id:string = "",
        public provider_id: string = '',
        public name:string = '',
        public effective_end_date = null,
        public effective_start_date = null,
        public is_active: string = "true",
        public comments: string = "",
        public is_dental: boolean = false,
        public is_tier: boolean = false,
        public tier_charge1: number = null,
        public tier_charge2: number = null,
        public tier_charge3: number = null,
        public type: string = '',
        public md_expected_fee_percentage: number = null,
        public np_expected_fee_percentage: number = null,
        public lcsw_expected_fee_percentage: number = null,
    ){}

    }