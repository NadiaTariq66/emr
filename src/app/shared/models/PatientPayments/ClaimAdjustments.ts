export class ClaimAdjustments {
    constructor(
        public id :string = "",
        public group_code :string = "",
        public reason_code :string = "",
        public amount :any = 0.00,
        public IsNew :boolean = true,
        public other_amount :any = 0.00,
        public is_other_pr_adjustment :boolean = false,
    ){}

}