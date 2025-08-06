import {Directive, ElementRef, HostListener, Input, AfterViewInit, OnDestroy} from '@angular/core';

@Directive({selector: '[scrollToFirstInvalid]'})
export class ScrollToFirstInvalidDirective implements OnDestroy{
  @Input('formGroup') formGroup = null;
  
  observer;
  constructor(private el: ElementRef) {
    
    
  }
  ngOnDestroy(){
    this.unsubscribeMutationObserver();
  }
  // static scrollToElement(element) {
  //   if (element) {
  //     const distance = window.pageYOffset - Math.abs(element.getBoundingClientRect().y);

  //     window.scroll({
  //       behavior: 'smooth',
  //       left: 0,
  //       top: element.getBoundingClientRect().top + window.scrollY - 150
  //     });

  //     setTimeout(() => {
  //       element.focus();
  //       element.blur(); // Trigger error messages
  //       element.focus();
  //     }, distance);
  //   }
  // }

  // static markFormGroupTouched(formGroup) {
  //   (<any>Object).values(formGroup.controls).forEach(control => {
  //     control.markAsTouched();

  //     if (control.controls) {
  //       ScrollToFirstInvalidDirective.markFormGroupTouched(control);
  //     }
  //   });
  // }
  static scrolledFlag : boolean = false;
  static focusInvalidField(form,toScroll = false){
    for(let key in form.controls){
      if(form.get(key).invalid){
        if(form.get(key).controls){
          this.focusInvalidField(form.get(key),true);
        }
        if(this.scrolledFlag==false){
          var ele = document.querySelector('#'+key);
          if(ele){
            ele.scrollIntoView({ behavior: 'smooth' });
            if(toScroll==true){
              this.scrolledFlag = true;
            }

          }
          break;
        }else{
          return;
        }

      }
      

    }
  }
  unsubscribeMutationObserver(){
    if(this.observer){
      this.observer.disconnect(); 
      this.observer = undefined;

    }
  }
  getInvalidElement(){
    const invalidCtrl = this.el.nativeElement.querySelector('.is-invalid');
    const modalScroll = document.querySelector('.modal');
   
    if(invalidCtrl){
      if(modalScroll) {
        invalidCtrl.scrollIntoView({ behavior: 'smooth' })-100;
      }
      else {
        window.scroll({
          behavior: 'smooth',
          left: 0,
          top: invalidCtrl.getBoundingClientRect().top + window.scrollY - 150
        });

      }
   
      this.unsubscribeMutationObserver();
    }
  }
  @HostListener('submit', ['$event'])
  onSubmit(event=null) {
    // event.preventDefault();
    if (!this.formGroup.valid) {
      const formControlInvalid = this.el.nativeElement.querySelector('.is-invalid');
      const modalScroll = document.querySelector('.modal');

      if(formControlInvalid){
        // const distance = window.pageYOffset - Math.abs(formControlInvalid.getBoundingClientRect().y);
        if(modalScroll){

          formControlInvalid.scrollIntoView({ behavior: 'smooth' })-100;
        }
        else {
          window.scroll({
            behavior: 'smooth',
            left: 0,
            top: formControlInvalid.getBoundingClientRect().top + window.scrollY - 150
          });

        }
      
        // formControlInvalid.scrollIntoView({ behavior: 'smooth',block : 'start'});
      }else{
        // ScrollToFirstInvalidDirective.focusInvalidField(this.formGroup);
        // const element = this.el.nativeElement.querySelector('form');
        const element = document.querySelector('form');

        var observerOptions = {
          childList: true,
          attributes: true,
          subtree: true //Omit or set to false to observe only changes to the parent node.
        }
        this.observer = new MutationObserver(() => {this.getInvalidElement() });
        this.observer.observe(element,observerOptions); // See linked MDN doc for option
      }
     
      // if(formControlInvalid){
      //   formControlInvalid.scrollIntoView({ behavior: 'smooth' });
      // }else{
      //   ScrollToFirstInvalidDirective.focusInvalidField(this.formGroup);
      // }
      // ScrollToFirstInvalidDirective.markFormGroupTouched(this.formGroup);
      // // const formControlInvalid = this.el.nativeElement.querySelector('.is-invalid');
      // const formControlInvalid = this.el.nativeElement.querySelector('.is-invalid');
      // var elementsKeys = Object.keys(event.target);
      // for(var i=0;i<elementsKeys.length;i++){
      //   var elementFound = false;
      //   var classList : Array<any> = event.target[elementsKeys[i]].classList;
      //   if(classList){
      //     for(let j=0;j<classList.length;j++){
      //        if(classList[j]=='is-invalid'){
      //          elementFound = true;
      //          this.el.nativeElement = event.target[elementsKeys[i]];
      //          break;
      //        } 
      //     }
      //     if(elementFound==true){
      //       break;
      //     }

      //   }
      // }
      
    //   if (this.el.nativeElement) {
    //     return ScrollToFirstInvalidDirective.scrollToElement(this.el.nativeElement);
    //   } else {
    //     // The first element is the global form and here we are looking for the first nested form
    //     const formGroupInvalid = this.el.nativeElement.querySelectorAll('form .is-invalid');
    //     if (formGroupInvalid && formGroupInvalid.length) {
    //       return ScrollToFirstInvalidDirective.scrollToElement(formGroupInvalid[0]);
    //     }
    //   }

    //   return ScrollToFirstInvalidDirective.scrollToElement(this.el.nativeElement);
     }else{
      this.unsubscribeMutationObserver();
      return;
     }
  }
}
