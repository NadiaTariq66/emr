export class Tooth {
    constructor(
        public left_side: Surface,
        public right_side: Surface,
        public top_side: Surface,
        public bottom_side: Surface,
        public center_side: Surface,
        public is_missing: boolean = false,
        public is_tobe_extracted: boolean = false,
        public is_selected: boolean = false,
        public is_history: boolean = false,
    ){}
}
export class Surface{
    constructor(
        public name: string = '',
        public is_selected: boolean = false,
        public is_history: boolean = false,
    ){}

}