export class Batch {
    constructor(
        public id :string = "",
        public payment_batch_number :string = "",
        public check_number :string = "",
        public check_date :any = null,
        public check_amount :any = null,
        public batch_paid_amount :any = null,
        public description :string = "",
        public is_active :boolean = true,
        public plan_id :any = null,
        public check_paid_amount :any = null,
        public check_unpaid_amount :any = null,
        public deposit_date :any = null,
        public deposit_method :any = null,

    ){}

}