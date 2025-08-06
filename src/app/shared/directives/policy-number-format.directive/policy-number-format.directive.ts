import { Directive, ElementRef, HostListener, Input } from '@angular/core';
import { AbstractControl, NgControl, ValidatorFn } from '@angular/forms';

@Directive({
  selector: '[appPolicyNumberFormat]'
})
export class PolicyNumberFormatDirective {
  @Input() format: string[];

  formatMap: { [key: string]: RegExp } = {
    'A': new RegExp('[\\s\\S]'),
    'B': new RegExp('[a-zA-Z]'),
    'C': new RegExp('\\d'),
    'D': new RegExp('[a-zA-Z\\d]')
  };

  constructor(private el: ElementRef, private ngControl: NgControl) { }

  private getFormatValidator(formats: string[]): ValidatorFn | null {
    if (formats && formats.length > 0) { // Check if formats array is not empty
      const regexArrays = formats.map(format =>
        format.split('').map(code => this.formatMap[code]) // Map each format to an array of RegExp
      );
      const combinedRegexes = regexArrays.map(regexArray =>
        new RegExp(`^${regexArray.map(regex => regex.source).join('')}$`) // Combine regex arrays into single regex
      );

      return (control: AbstractControl) => {
        if (control.value) {
          // Check if control value matches any of the combined regexes
          const isValidFormat = combinedRegexes.some(regex => regex.test(control.value));
          return isValidFormat ? null : { formatInvalid: true };
        } else {
          return null;
        }
      };
    }

    return null;
  }

  @HostListener('focusout') onFocusOut() {
    const inputValue = this.el.nativeElement.value;

    // Get the existing validators on the policy_number FormControl
    const existingValidators = this.ngControl.control.validator ? [this.ngControl.control.validator] : [];

    // Get the format validator based on the specified format
    const formatValidator = this.getFormatValidator(this.format);

    // Apply the format validator first
    this.ngControl.control.setValidators([formatValidator]);

    // Reapply the existing validators
    this.ngControl.control.setValidators([
      ...this.ngControl.control.validator ? [this.ngControl.control.validator] : [],
      ...existingValidators,
    ]);

    // Trigger validation to update the UI
    this.ngControl.control.updateValueAndValidity();

  }

}
