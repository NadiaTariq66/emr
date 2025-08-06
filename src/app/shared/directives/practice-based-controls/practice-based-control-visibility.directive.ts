import { Directive, Input, ElementRef, HostListener, OnInit } from '@angular/core';

@Directive({
  selector: '[PracticeBasedVisibility]'
})
export class PracticeBasedVisibilityDirective implements OnInit{

    controlsList = [];
    // 
    @Input("controlName") controlName : string = '';
    constructor(private eRef: ElementRef) { 
        this.controlsList['servicing_provider'] = '111,233,67';
    }
    ngOnInit(){
        let practice_id = localStorage.getItem('current_practice_id');
        if(this.controlsList && this.controlsList[this.controlName]){
            if(this.controlsList[this.controlName].indexOf(practice_id)<=-1){
                this.eRef.nativeElement.style.display = "none";
            }
        }
    }
    getControlVisiblityStatus(controlName){
        let practice_id = localStorage.getItem('current_practice_id');
        if(this.controlsList && this.controlsList[controlName]){
            if(this.controlsList[controlName].indexOf(practice_id)>-1){
                return true;
            }
        }
        return false;
    }
  
}
