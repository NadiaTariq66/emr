import { Injectable, OnDestroy } from "@angular/core";
import { isArray } from "util";
import { PRACTICEIDs } from "../../enums/PracticeIDs";
import { ShareDataService } from "../share-data/share-data.service";

@Injectable({
    providedIn : 'root'
})
export class ClaimScrubberService implements OnDestroy {
    constructor(private shareData : ShareDataService){}
    scrubValidatorsSubscriptions = {};
    current_practice_id = localStorage.getItem('current_practice_id');
    family_planning_cpt_codes = ['11976','11981','11982','11983','57170','57454','58300','58301','81025',
    'A4261','A4266','A4267','A4268','A4269','H1010','J1050','J7300','J7302','J7303','J7304','J7307','S4993'];
    
    family_planning_icd10_codes = ['Z30.011','Z30.013','Z30.014','Z30.018','Z30.019','Z30.012','Z30.02','Z30.09',
    'Z30.430','Z30.432','Z30.433','Z30.2','Z30.8','Z30.40','Z30.41','Z30.431','Z30.49','Z30.42','Z30.019','Z30.9',
    'Z31.42','Z31.61','Z31.62','Z31.69','Z31.83','Z31.89','Z31.81','Z31.82'];


    ngOnDestroy(): void {
        for(let k in this.scrubValidatorsSubscriptions){
          if(this.scrubValidatorsSubscriptions[k]){
            this.scrubValidatorsSubscriptions[k].unsubscribe();
          }
        }
    }


    setForInputFields(InputFields,form,Validators,parentForm=null){
        var isFormSubmitted = false;
        if(InputFields.length>0)
        {
            InputFields.forEach(item => {

            if(form[item.control_name])
            {

                
                if(item.validation['isRequired'] && form[item.control_name].status !='INVALID')
                {   
                    if(item.control_name == 'is_self_pay' || item.control_name == 'is_exclude_edi'){
                        // Need to make sure that these controls should be unchecked.

                        var patern = '^((?!.*true.*).)*$';
                        var control_name  = item.control_name == 'is_self_pay' ? 'Self Pay' : 'Exclude EDI/HCFA';
                        form[item.control_name].setValidators(Validators.pattern(patern));
                        form[item.control_name]['custom_message'] = control_name +' should be unchecked.';
                        form[item.control_name].setErrors({pattern : true,message:control_name +' should be unchecked.'});
                        if(form[item.control_name].value == false)
                        form[item.control_name].setValue(null);

                    }if(item.control_name == 'hipaa_referral_code' && (this.current_practice_id == '165'||this.current_practice_id == '102')){
                        var validators_arr = [];
                        if(form[item.control_name].validator){
                            validators_arr.push(form[item.control_name].validator);
                        }
                        validators_arr.push(Validators.required);
                        form[item.control_name].setValidators(validators_arr);
                        form[item.control_name].setErrors({required : true});
                        if(form[item.control_name].value == false)
                            form[item.control_name].setValue(null);
                            
                        this.scrubValidatorsSubscriptions['encounter_visit_type'] = parentForm['encounter_visit_type'].valueChanges.subscribe(change=>{
                            this.setHippaReferralCodeValidationRule(form,item,Validators,parentForm,'visit_type');
                        });

                        let chargeProcedures = parentForm['ChargeProcedure'].value;
                        for(let i=0;i<chargeProcedures.length;i++){
                            this.scrubValidatorsSubscriptions['cpt_code'+i] = parentForm['ChargeProcedure'].at(i).get('cpt_code').valueChanges.subscribe(change=>{
                                this.setHippaReferralCodeValidationRule(form,item,Validators,parentForm,'cpt_code');
                            });
                        }
                        if(parentForm && parentForm['insurance_name']){
                            this.scrubValidatorsSubscriptions['insurance_name'] = parentForm['insurance_name'].valueChanges.subscribe(change=>{
                                this.setHippaReferralCodeValidationRule(form,item,Validators,parentForm,'insurance');
                            });
                        }
                        if(parentForm && parentForm['responsible_party']){
                            this.scrubValidatorsSubscriptions['responsible_party'] = parentForm['responsible_party'].valueChanges.subscribe(change=>{
                                this.setHippaReferralCodeValidationRule(form,item,Validators,parentForm,'responsible_party');
                            });
                        }
                    }else{

                        var validators_arr = [];
                        if(form[item.control_name].validator){
                            validators_arr.push(form[item.control_name].validator);
                        }
                        validators_arr.push(Validators.required);
                        form[item.control_name].setValidators(validators_arr);
                        form[item.control_name].setErrors({required : true});
                        if(item.message){
                            form[item.control_name]['custom_message'] = item.message;
                        }
                        if(form[item.control_name].value == false)
                            form[item.control_name].setValue(null);
                        
                    }
                }
                else if(item.validation['minlength'] > 0)
                {
                var validators_arr = [];
                if(form[item.control_name].validator){
                    validators_arr.push(form[item.control_name].validator);
                }
                validators_arr.push(Validators.minLength(item.validation['minlength']));
                form[item.control_name]['custom_message'] = item.validation['minlength'];
                form[item.control_name].setValidators(validators_arr);
                form[item.control_name].setErrors({minlength : true});
                }
                else if(item.validation['maxlength'] > 0)
                {
                var validators_arr = [];
                if(form[item.control_name].validator){
                    validators_arr.push(form[item.control_name].validator);
                }
                validators_arr.push(Validators.maxLength(item.validation['maxlength']));
                form[item.control_name]['custom_message'] = item.validation['maxlength'];
                form[item.control_name].setValidators(validators_arr);
                form[item.control_name].setErrors({maxlength : true});
                }
                else if(item.validation['checkValidity'])
                {
                    var patern = '^((?!.*'+item.validation['checkValidity']+'.*).)*$';
                    var message = 'Modifier '+item.validation['checkValidity']+' is invalid.';

                    
                    // var message = item.message;
                    if(item.validation['type'] && item.validation['type'] == 'valid'){
                        patern = '^((.*'+item.validation['checkValidity']+'.*))*$';
                        message = item.validation['message'];
                        if(item.validation['rule'] && item.validation['rule'] == "EPSDT_modifier"){
                            this.scrubValidatorsSubscriptions[item.control_name] = form[item.control_name].valueChanges.subscribe(change=>{
                                this.setEPSTDModifierValidationRule(form,item,Validators,parentForm);
                            });
                        }else if(item.validation['rule'] && item.validation['rule'] == "participating_provider"){
                            this.scrubValidatorsSubscriptions[item.control_name] = form[item.control_name].valueChanges.subscribe(change=>{
                                this.setParticipatingProviderValidationRule(form,item,Validators,parentForm);
                            });    
                        }else if(item.validation['rule'] && item.validation['rule'] == "EPSDT_DIAGNOSIS_CODE"){
                            this.scrubValidatorsSubscriptions[item.control_name] = form[item.control_name].valueChanges.subscribe(change=>{
                                this.setEPSDTDiagnosisCode(form,item,Validators,parentForm);
                            });    
                        }
                    }else if(item.validation['is_hospice']){
                        let csvValues = item.validation['checkValidity']; // Assuming this holds the CSV values
                        let valuesArray = csvValues.split(','); // Split CSV into an array
                        let escapedValues = valuesArray.map(val => val.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
                        patern = '^(' + escapedValues.map(val => `(.*${val}.*)`).join('|') + ')*$';
                        message = item.message;


                        // patern = '^((.*'+item.validation['checkValidity']+'.*))*$';
                        // message = item.message;
                    }else if(item.validation['pos_billing_provider_specialty_id'] && item.validation['place_of_service_id']){

                        this.scrubValidatorsSubscriptions['specialty_control_subscription'] = form[item.control_name].valueChanges.subscribe(change=>{
                            this.setSpecialtyValidationRule(form,item,Validators);
                        });

                        this.scrubValidatorsSubscriptions['place_of_service_id_subscription'] = form['place_of_service_id'].valueChanges.subscribe(change=>{
                        this.setSpecialtyValidationRule(form,item,Validators);
                        });

                        patern = 'false';
                        message = item.message;
                    }else if(item.validation['rule'] && (item.validation['rule'] == 'telehealth_visits') && (this.current_practice_id == '165'||this.current_practice_id == '102')){
                        this.scrubValidatorsSubscriptions[item.control_name] = form[item.control_name].valueChanges.subscribe(change=>{
                            this.setTelehealthVisitValidationRule(form,item,Validators,parentForm);
                        });
                        if(parentForm && parentForm['insurance_name']){
                        this.scrubValidatorsSubscriptions['insurance_name'] = parentForm['insurance_name'].valueChanges.subscribe(change=>{
                            this.setTelehealthVisitValidationRule(form,item,Validators,parentForm);
                        });
                        }
                        if(parentForm && parentForm['responsible_party']){
                        this.scrubValidatorsSubscriptions['responsible_party'] = parentForm['responsible_party'].valueChanges.subscribe(change=>{
                            this.setTelehealthVisitValidationRule(form,item,Validators,parentForm);
                        });
                        }
                        patern = 'false';
                        message = item.message;
                    }else if(item.validation['rule'] && (item.validation['rule'] == 'pos_99')  && (this.current_practice_id == '165'||this.current_practice_id == '102')){
                        this.scrubValidatorsSubscriptions[item.control_name] = form[item.control_name].valueChanges.subscribe(change=>{
                            this.setPlanCPTCodePlaceOfServiceValidationRule(form,item,Validators,parentForm);
                        });
                        if(form && form['insurance_name']){
                        this.scrubValidatorsSubscriptions['insurance_name'] = form['insurance_name'].valueChanges.subscribe(change=>{
                            this.setPlanCPTCodePlaceOfServiceValidationRule(form,item,Validators,parentForm);
                        });
                        }
                        if(form && form['responsible_party']){
                        this.scrubValidatorsSubscriptions['responsible_party'] = form['responsible_party'].valueChanges.subscribe(change=>{
                            this.setPlanCPTCodePlaceOfServiceValidationRule(form,item,Validators,parentForm);
                        });
                        }
                        let chargeProcedures = form['ChargeProcedure'].value;
                        for(let i=0;i<chargeProcedures.length;i++){
                        this.scrubValidatorsSubscriptions['cpt_code'+i] = form['ChargeProcedure'].at(i).get('cpt_code').valueChanges.subscribe(change=>{
                            this.setPlanCPTCodePlaceOfServiceValidationRule(form,item,Validators,parentForm);
                        });
                        }
                        if(form && form['encounter_visit_type']){
                            this.scrubValidatorsSubscriptions['encounter_visit_type'] = form['encounter_visit_type'].valueChanges.subscribe(change=>{
                                this.setPlanCPTCodePlaceOfServiceValidationRule(form,item,Validators,parentForm);
                            });
                        }

                        patern = 'false';
                        message = item.message;
                    }else if(item.validation['rule'] && (item.validation['rule'] == 'amerigroup_ob_patients')  && (this.current_practice_id == '165'||this.current_practice_id == '102')){
                        if(parentForm && parentForm['insurance_name']){
                        this.scrubValidatorsSubscriptions['insurance_name'] = parentForm['insurance_name'].valueChanges.subscribe(change=>{
                            this.setAmerigroupOBPatientsValidationRule(form,item,Validators,parentForm);
                        });
                        }
                        if(parentForm && parentForm['responsible_party']){
                        this.scrubValidatorsSubscriptions['responsible_party'] = parentForm['responsible_party'].valueChanges.subscribe(change=>{
                            this.setAmerigroupOBPatientsValidationRule(form,item,Validators,parentForm);
                        });
                        }
                        // if(parentForm && parentForm['location_id']){
                        // this.scrubValidatorsSubscriptions['location_id'] = parentForm['location_id'].valueChanges.subscribe(change=>{
                        //     this.setAmerigroupOBPatientsValidationRule(form,item,Validators,parentForm);
                        // });
                        // }
                        this.scrubValidatorsSubscriptions[item.control_name] = form[item.control_name].valueChanges.subscribe(change=>{
                        this.setAmerigroupOBPatientsValidationRule(form,item,Validators,parentForm);
                        });
                        patern = 'false';
                        message = item.message;
                    }else if(item.validation['rule'] && (item.validation['rule'] == 'office_visit_modifier')  && (this.current_practice_id == '165'||this.current_practice_id == '102')){
                        this.scrubValidatorsSubscriptions[item.control_name] = form[item.control_name].valueChanges.subscribe(change=>{
                            this.setOfficeVisitModifierValidationRule(form,item,Validators,parentForm);
                        });
                        patern = 'false';
                        message = item.message;
                    }else if(item.validation['rule'] && (item.validation['rule'] == 'enm_visit_modifier')  && (this.current_practice_id == '165'||this.current_practice_id == '102')){
                        this.scrubValidatorsSubscriptions[item.control_name] = form[item.control_name].valueChanges.subscribe(change=>{
                            this.setENMVisitModifierValidationRule(form,item,Validators,parentForm);
                        });
                        patern = 'false';
                        message = item.message;
                    }else if(item.validation['rule'] && (item.validation['rule'] == 'enm_visit_modifier_dng')  && (this.current_practice_id == '450'||this.current_practice_id == '102')){
                        patern = '.*' + item.validation['checkValidity'] + '.*';
                        message = item.message;
                    }else if(item.validation['rule'] && (item.validation['rule'] == 'office_visit_modifier_cpts')  && (this.current_practice_id == '165'||this.current_practice_id == '102')){
                        this.scrubValidatorsSubscriptions[item.control_name] = form[item.control_name].valueChanges.subscribe(change=>{
                            this.setOfficeVisitModifierCPTsValidationRule(form,item,Validators,parentForm);
                        });
                        patern = 'false';
                        message = item.message;
                    }else if(item.validation['rule'] && (item.validation['rule'] == 'family_planning')  && (this.current_practice_id == '165'||this.current_practice_id == '102')){
                        if(form && form['insurance_name']){
                            this.scrubValidatorsSubscriptions['insurance_name'] = form['insurance_name'].valueChanges.subscribe(change=>{
                                this.setFamilyPlanningValidationRule(form,item,Validators,parentForm);
                            });
                        }
                        if(form && form['responsible_party']){
                            this.scrubValidatorsSubscriptions['responsible_party'] = form['responsible_party'].valueChanges.subscribe(change=>{
                                this.setFamilyPlanningValidationRule(form,item,Validators,parentForm);
                            });
                        }
                        this.scrubValidatorsSubscriptions['cpt_code'] = form['cpt_code'].valueChanges.subscribe(change=>{
                            this.setFamilyPlanningValidationRule(form,item,Validators,parentForm);
                        });
                        this.scrubValidatorsSubscriptions['modifiers'] = form['modifiers'].valueChanges.subscribe(change=>{
                            this.setFamilyPlanningValidationRule(form,item,Validators,parentForm);
                        });
                        patern = 'false';
                        message = item.message;
                    }else if(item.validation['rule'] && (item.validation['rule'] == 'ud_injection_code')  && (this.current_practice_id == '165'||this.current_practice_id == '102')){
                        this.scrubValidatorsSubscriptions['cpt_code'] = form['cpt_code'].valueChanges.subscribe(change=>{
                            this.setInjectionCodeValidationRule(form,item,Validators,parentForm);
                        });
                        this.scrubValidatorsSubscriptions['modifiers'] = form['modifiers'].valueChanges.subscribe(change=>{
                            this.setInjectionCodeValidationRule(form,item,Validators,parentForm);
                        });
                        patern = 'false';
                        message = item.message;
                    }else if(item.validation['rule'] && (item.validation['rule'] == 'plan_subscriber_relationship_combination')  && (this.current_practice_id == '165'||this.current_practice_id == '102')){
                        patern = '^((.*'+item.validation['checkValidity']+'.*))*$';
                        message = item.message
                    }else if(item.validation['rule'] && (item.validation['rule'] == "in_effective_diagnosis_dos")){
                        if(item['diagnosisListViewEnabled']){
                            patern = "";
                        }
                        if(item['icd_10_codes']){
                            for(let i=0;i<item['icd_10_codes'].length;i++){
                                let code = item['icd_10_codes'][i]['code']? item['icd_10_codes'][i]['code'] : item['icd_10_codes'][i]['icd10_code'];
                                if(item.validation['in_effective_diagnosis_codes'] && item.validation['in_effective_diagnosis_codes'][code]){
                                    item['icd_10_codes'][i]['invalidEffectiveDates'] = true;
                                    item['icd_10_codes'][i]['effective_start_date'] = item.validation['in_effective_diagnosis_codes'][code]['icd_effective_start_date'];
                                    item['icd_10_codes'][i]['effective_end_date'] = item.validation['in_effective_diagnosis_codes'][code]['icd_effective_end_date'];
                                }
                            }
                        }
                        if(form[item.control_name]){
                            form[item.control_name].updateValueAndValidity();
                        }
                    }else if(item.validation['rule'] && (item.validation['rule'] == "invalid_diagnosis_codes" || item.validation['rule'] == "unspecified_diagnosis_codes")){
                        if(item['icd_10_codes']){
                            for(let i=0;i<item['icd_10_codes'].length;i++){
                                let code = item['icd_10_codes'][i]['code']? item['icd_10_codes'][i]['code'] : item['icd_10_codes'][i]['icd10_code'];
                                if(item.validation['invalid_diagnosis_codes'] && item.validation['invalid_diagnosis_codes'][code]){
                                    item['icd_10_codes'][i]['invalidICDCode'] = true;
                                }
                                // else if(item.validation['unspecified_diagnosis_codes'] && item.validation['unspecified_diagnosis_codes'][code]){
                                //     item['icd_10_codes'][i]['invalidUnspecifiedICDCode'] = true;
                                // }
                            }
                        }
                        if(item['diagnosisListViewEnabled']){
                            patern = "";
                        }
                        if(form[item.control_name]){
                            form[item.control_name].updateValueAndValidity();
                        }
                    }else if(item.validation['rule'] && (item.validation['rule'] == "invalid_diagnosis_code_range" || item.validation['rule'] == "non_primary_diagnosis_code")){
                        if(item['icd_10_codes']){
                            let code = item['icd_10_codes'][0]['code']? item['icd_10_codes'][0]['code'] : item['icd_10_codes'][0]['icd10_code'];
                            if(item.validation['invalid_diagnosis_codes'] && item.validation['invalid_diagnosis_codes'][code]){
                                if(item.validation['rule'] == "invalid_diagnosis_code_range"){
                                    item['icd_10_codes'][0]['invalidICDCodeRange'] = true;
                                }else if(item.validation['rule'] == "non_primary_diagnosis_code"){
                                    item['icd_10_codes'][0]['invalidPrimaryICDCode'] = true;
                                }
                            }
                        }
                        if(item['diagnosisListViewEnabled']){
                            patern = "";
                        }
                        if(form[item.control_name]){
                            form[item.control_name].updateValueAndValidity();
                        }
                    }else if(item.validation['rule'] && (item.validation['rule'] == "cpt_fee_schedule")){
                        patern = '';
                        this.scrubValidatorsSubscriptions[item.control_name] = form[item.control_name].valueChanges.subscribe(change=>{
                            this.checkCPTValidityByFeeSchedule(form,item,Validators,parentForm);
                        });
                        this.scrubValidatorsSubscriptions[item.control_name] = form['charge_amount'].valueChanges.subscribe(change=>{
                            this.checkCPTValidityByFeeSchedule(form,item,Validators,parentForm);
                        });
                        let charge_amount = form['charge_amount'].value;
                        if(charge_amount!= 0.01){
                            form[item.control_name]['is_scrubber_error_exist'] = true;
                            patern = 'false';
                            message = item.message;
                        }
                    }else if(item.validation['rule'] && (item.validation['rule'] == "ndc_for_jcodes")){
                        this.scrubValidatorsSubscriptions['cpt_code'] = form['cpt_code'].valueChanges.subscribe(change=>{
                            this.checkNDCValidityForJCodes(form,item,Validators,parentForm);
                        });
                        this.checkNDCValidityForJCodes(form,item,Validators,parentForm);
                        message = item.message;
                        patern = '';
                    }else if(item.validation['rule'] && (item.validation['rule'] == "policy_number") && (this.current_practice_id == '720'||this.current_practice_id == '102')){
                        this.scrubValidatorsSubscriptions['policy_number'] = form['policy_number'].valueChanges.subscribe(change=>{
                            this.checkPolicyNumberValidity(form,item,Validators,parentForm);
                        });
                        this.scrubValidatorsSubscriptions['subscriber_policy_number'] = form['subscriber_policy_number'].valueChanges.subscribe(change=>{
                            this.checkPolicyNumberValidity(form,item,Validators,parentForm);
                        });
                        this.scrubValidatorsSubscriptions['subscriber_relationship'] = form['subscriber_relationship'].valueChanges.subscribe(change=>{
                            this.checkPolicyNumberValidity(form,item,Validators,parentForm);
                        });
                        message = item.message;
                        patern = 'false';
                        let relationship = form['subscriber_relationship'].value;
                        let ctrl_name = relationship == 18? 'policy_number' : 'subscriber_policy_number';
                        (form[ctrl_name] as any)['is_scrubber_error_exist'] = true;
                    }else if(item.validation['rule'] && (item.validation['rule'] == "special_char_in_address")){
                        this.scrubValidatorsSubscriptions[item.control_name] = form[item.control_name].valueChanges.subscribe(change=>{
                            this.checkAddressWithoutSpecialCharacters(form,item,Validators,parentForm);
                        });
                        message = item.message;
                        patern = 'false';
                        (form[item.control_name] as any)['is_scrubber_error_exist'] = true;
                    }else if(item.validation['rule'] && (item.validation['rule'] == 'UA_MODIFIER_RULE')  && (this.current_practice_id == PRACTICEIDs.BCBS_PRACTICE || this.current_practice_id == PRACTICEIDs.BANGALI_HEALTH_CARE)){
                        this.scrubValidatorsSubscriptions['cpt_code'] = form['cpt_code'].valueChanges.subscribe(change=>{
                            this.setPsychotherapyUAModiferRule(form,item,Validators,parentForm);
                        });
                        this.scrubValidatorsSubscriptions['modifiers'] = form['modifiers'].valueChanges.subscribe(change=>{
                            this.setPsychotherapyUAModiferRule(form,item,Validators,parentForm);
                        });
                        patern = 'false';
                        message = item.message;
                    }else if(item.validation['rule'] && (item.validation['rule'] == 'non_hospice_modifiers')){
                        this.scrubValidatorsSubscriptions['modifiers'] = form['modifiers'].valueChanges.subscribe(change=>{
                            this.setNonHospiceModifiersRule(form,item,Validators,parentForm);
                        });
                        patern = 'false';
                        message = item.message;
                    }else if(item.validation['rule'] && (item.validation['rule'] == 'impact_health_cpt_pos_rule')  && (this.current_practice_id == '1218' || this.current_practice_id == '102')){
                        this.scrubValidatorsSubscriptions['place_of_service_id'] = parentForm['place_of_service_id'].valueChanges.subscribe(change=>{
                            this.setImpactHealthPOSENMCodeValidationRule(form,item,Validators,parentForm);
                        });
                        let chargeProcedures = parentForm['ChargeProcedure'].value;
                        for(let i=0;i<chargeProcedures.length;i++){
                            this.scrubValidatorsSubscriptions['cpt_code'+i] = parentForm['ChargeProcedure'].at(i).get('cpt_code').valueChanges.subscribe(change=>{
                                this.setImpactHealthPOSENMCodeValidationRule(form,item,Validators,parentForm);
                            });
                        }
                        patern = 'false';
                        message = item.message;
                    }
                    var validators_arr = [];
                    if(form[item.control_name].validator){
                        validators_arr.push(form[item.control_name].validator);
                    }
                    form[item.control_name]['originalValidators'] = form[item.control_name].validator?[form[item.control_name].validator] : [];
                    if(patern){
                        validators_arr.push(Validators.pattern(patern));
                        if(form[item.control_name]){
                            if(isArray(form[item.control_name].value) && form[item.control_name].value.length == 0){
                                validators_arr.push(Validators.required);
                            }else if(!form[item.control_name].value){
                                validators_arr.push(Validators.required);
                            }
                        }
                    }

                    form[item.control_name].setValidators(validators_arr);
                    form[item.control_name]['custom_message'] = message;
                    form[item.control_name].setErrors({pattern : true,message:message});

                    //The below condition is also setting null in empties array
                    //due to which pattern errors not working on null value.
                    // if(form[item.control_name].value == false)
                    //    form[item.control_name].setValue(null);
                }
                else if(item.validation['checkRadio'] && item.validation['checkRadio'] == "1")
                {
                // var patern = '('+ item.validation['checkRadio'] +')';
                // var validators_arr = [];
                // if(form[item.control_name].validator){
                //   validators_arr.push(form[item.control_name].validator);
                // }
                // validators_arr.push(Validators.pattern(patern));

                // form[item.control_name].setValidators(validators_arr);
                // form[item.control_name]['custom_message'] = "Provider is not associated to any group.";
                // form[item.control_name].setErrors({pattern : true,message:'Provider is not associated to any group.'});
                // if(form[item.control_name].value == false)
                //    form[item.control_name].setValue(null);
                }
                else if(item.validation['min'])
                {
                    form[item.control_name].setValidators([Validators.min(item.validation['min'])]);
                    form[item.control_name]['custom_message'] = item.message;
                    form[item.control_name].setErrors({min : true,message:item.message});
                }
                else if(item.validation['max'])
                {
                    form[item.control_name].setValidators([Validators.max(item.validation['max'])]);
                    form[item.control_name]['custom_message'] = item.message;
                    form[item.control_name].setErrors({max : true,message:item.message});
                }
                
                form[item.control_name].updateValueAndValidity({emitEvent:false});
                isFormSubmitted=true;
            }
            });
        }
        return isFormSubmitted;
    }

    setSpecialtyValidationRule(form,item,Validators){
        var patern='';
        if((form[item.control_name].value == item.validation['pos_billing_provider_specialty_id'])
        || (form[item.control_name].value != item.validation['pos_billing_provider_specialty_id'])
        && form['place_of_service_id'].value != item.validation['place_of_service_id']){
            patern = '^[a-zA-Z0-9_]+$';
        }
        else{
        patern = 'false';
        }
        form[item.control_name].setValidators(Validators.pattern(patern),{emitEvent:false});
        form[item.control_name]['custom_message'] = item.message;
        form[item.control_name].setErrors({pattern : true,message:item.message});
        form[item.control_name].updateValueAndValidity({emitEvent:false});
    }
    setTelehealthVisitValidationRule(form,item,Validators,parentForm){
        var pattern='';
        let modifiersList = form[item.control_name].value;
        let encounter_visit_type : string = (parentForm['encounter_visit_type'] && parentForm['encounter_visit_type'].value)? parentForm['encounter_visit_type'].value : '';

        if(parentForm && parentForm['insurance_name'] && parentForm['responsible_party']){
            let insuranceList = parentForm['insurance_name'].value? parentForm['insurance_name'].value : [];
            let responsible_party = parentForm['responsible_party'].value;
            let plan = '';
            let GT_modifier_exist = false;
            let modifier_95_exist = false;
            let cpt_code = form['cpt_code'].value?form['cpt_code'].value : '';
            for(let i=0;i<insuranceList.length;i++){
                if(insuranceList[i]['type'] == responsible_party){
                plan = insuranceList[i];
                break;
                }
            }
            if((encounter_visit_type.indexOf('telemed') > -1 || encounter_visit_type.indexOf('telehealth') > -1)){
                if(this.office_visit_codes().includes(cpt_code)){
                    if(plan && 
                        (plan['category_name'].toLowerCase() == 'medicare')){
                            for(let i=0;i<modifiersList.length;i++){
                                if(modifiersList[i] == 'GT'){
                                    GT_modifier_exist = true;
                                    break;
                                }
                            }
                            if(GT_modifier_exist){
                                pattern = 'false';
                            }
                    }else{
                        for(let i=0;i<modifiersList.length;i++){
                            if(modifiersList[i] == '95'){
                                modifier_95_exist = true;
                                break;
                            }
                        }
                        if(modifier_95_exist){
                            pattern = 'false';
                        }

                    }
                }
            }
        }else{
            pattern = '^[a-zA-Z0-9_]+$';
        }
        form[item.control_name].setValidators(Validators.pattern(pattern),{emitEvent:false});
        form[item.control_name]['custom_message'] = item.message;
        form[item.control_name].setErrors({pattern : true,message:item.message});
        form[item.control_name].updateValueAndValidity({emitEvent:false});
    }
    setPlanCPTCodePlaceOfServiceValidationRule(form,item,Validators,parentForm){
        var pattern='';
        let place_of_service_id = form['place_of_service_id'].value;
        let chargeProcedures = form['ChargeProcedure'].value;
        let insuranceList = form['insurance_name'].value? form['insurance_name'].value : [];
        let responsible_party = form['responsible_party'].value;
        let encounter_visit_type : string = (form['encounter_visit_type'] && form['encounter_visit_type'].value)? form['encounter_visit_type'].value : '';
        let dos_date = this.shareData.convertDate(form['dos_date'].value);
        let dob = this.shareData.convertDate(form['patient_name'].value?form['patient_name'].value['DOB'] : form['patient_name'].value);
        let location_id = form['location_id'].value;
        if(location_id && location_id['id']){
            location_id = location_id['id'];
        }
        const smcLocationArray = [3452, 3455, 3458, 5025, 5028, 5031, 5667, 5670, 5673];

        let plan = '';
        for(let i=0;i<insuranceList.length;i++){
            if(insuranceList[i]['type'] == responsible_party){
            plan = insuranceList[i];
            break;
            }
        }
        let patient_age = this.shareData.calculateAgeByDobWithoutYear(dob,dos_date);
        if(plan && (encounter_visit_type.indexOf('telemed') == -1 && encounter_visit_type.indexOf('telehealth') == -1)){
            if((this.current_practice_id == '165' && !smcLocationArray.includes(location_id)) || this.current_practice_id != '165'){
                let plan_name : string = plan['plan_name']?plan['plan_name'].toLowerCase() : '';
                let plan_category : string = plan['category_name']?plan['category_name'].toLowerCase() : ''; 
                let plan_category_id : string = plan['category']?plan['category'] : ''; 
                let specific_code_exist = false;
                if((encounter_visit_type.indexOf('well_child_visit') > -1) || (encounter_visit_type.indexOf('well_child_visit_new') > -1)){
                    if(
                        plan_name.indexOf('medicaid')>-1  || 
                        plan_name.indexOf('caresource')>-1 || 
                        plan_name.indexOf('peach state')>-1 ||
                        plan_name.startsWith('pshp')){ 

                        for (let x = 0; x < chargeProcedures.length; x++) {
                            let cpt_code = form['ChargeProcedure'].at(x).get('cpt_code').value;
                            if(patient_age && patient_age<=20 ){
                                if( this.child_vaccine_code().includes(cpt_code)){
                                    if(place_of_service_id != '99'){
                                        pattern = 'false';
                                        item.message = "Place of service must be 99 for for Medicaid, Caresource or Peachstate plan for vaccine and hearing/screening visits."
                                    }else{
                                        pattern = '^[a-zA-Z0-9_]+$';
                                    }
                                    break;
                                }

                            } 
                            if(patient_age && [17, 18, 19, 20].includes(patient_age)){
                                if(["99385" , "99395"].includes(cpt_code)){
                                    if(place_of_service_id != '99'){
                                        pattern = 'false';
                                        item.message = "Place of service must be 99 for for Medicaid, Caresource or Peachstate plan for patient age 17-20 with cpt code 99385 or 99395."
                                    }else{
                                        pattern = '^[a-zA-Z0-9_]+$';
                                    }
                                    break;
                                }
                            } else if((cpt_code >= 99381 && cpt_code <= 99384) || (cpt_code >= 99391 && cpt_code <= 99394)){
                                if(place_of_service_id != '99'){
                                    specific_code_exist = true;
                                    pattern = 'false';
                                    item.message = "Place of service must be 99 for for Medicaid, Caresource or Peachstate plan with cpt code range 99381-99384 and 99391-99394."
                                }else{
                                    pattern = '^[a-zA-Z0-9_]+$';
                                }
                                break;
                            }      
                            
                        }
                    }
                }
                if(!specific_code_exist){
                    if(
                        plan_name.indexOf('medicaid')>-1  || 
                        plan_name.indexOf('caresource')>-1 || 
                        plan_name.indexOf('peach state')>-1 ||
                        plan_name.startsWith('pshp')){ 
                        if(patient_age >= 21){
                            if(place_of_service_id != '50'){
                                pattern = 'false';
                                item.message = "Place of service must be 50 for Medicaid, Caresource or Peachstate plan for patient age over 21."
                            }else{
                                pattern = '^[a-zA-Z0-9_]+$';
                            }
                        }
                    }else if((plan_category_id == '3982' || plan_category_id == '91540')){
                        if(place_of_service_id != '11'){
                            pattern = 'false';
                            item.message = "Place of service must be 11 for Commercial plan."
                        }else{
                            pattern = '^[a-zA-Z0-9_]+$';
                        }

                    }else if(plan_name.indexOf('amerigroup')>-1){
                        if(place_of_service_id != '50'){
                            pattern = 'false';
                            item.message = 'Place of service must be 50 for Amerigroup plan.';
                        }else{
                            pattern = '^[a-zA-Z0-9_]+$';
                        }
                    }

                }
            }
        }
        
        form[item.control_name].setValidators(Validators.pattern(pattern),{emitEvent:false});
        form[item.control_name]['custom_message'] = item.message;
        form[item.control_name].setErrors({pattern : true,message:item.message});
        form[item.control_name].updateValueAndValidity({emitEvent:false});
    }
    setAmerigroupOBPatientsValidationRule(form,item,Validators,parentForm){
        var pattern='';
        let cpt_code = form['cpt_code'].value?form['cpt_code'].value : '';
        let modifiersList = form[item.control_name].value;
        let insuranceList = parentForm['insurance_name'].value? parentForm['insurance_name'].value : [];
        let responsible_party = parentForm['responsible_party'].value;
        let plan = '';
        let modifier_25_exist = false;
        for(let i=0;i<modifiersList.length;i++){
            if(modifiersList[i] == '25'){
            modifier_25_exist = true;
            break;
            }
        }
        for(let i=0;i<insuranceList.length;i++){
            if(insuranceList[i]['type'] == responsible_party){
            plan = insuranceList[i];
            break;
            }
        }
        if(plan){
            let plan_name = plan['plan_name']?plan['plan_name'].toLowerCase() : '';
            if(((cpt_code >= 99201 && cpt_code <= 99205) || (cpt_code >= 99211 && cpt_code <= 99215))){
                if(plan_name.indexOf('amerigroup')>-1 && !modifier_25_exist){ 
                    pattern = 'false';
                }
            }
        }

        form[item.control_name].setValidators(Validators.pattern(pattern),{emitEvent:false});
        form[item.control_name]['custom_message'] = item.message;
        form[item.control_name].setErrors({pattern : true,message:item.message});
        form[item.control_name].updateValueAndValidity({emitEvent:false});
    }
    setOfficeVisitModifierValidationRule(form,item,Validators,parentForm){
        var pattern='';
        let cpt_code = form['cpt_code'].value?form['cpt_code'].value : '';
        let modifiersList = form[item.control_name].value;
        let modifier_25_exist = false;
        let chargeProcedures = (parentForm && parentForm['ChargeProcedure'])? parentForm['ChargeProcedure'].value : [];
        for(let i=0;i<modifiersList.length;i++){
        if(modifiersList[i] == '25'){
            modifier_25_exist = true;
            break;
        }
        }
        if(((cpt_code >= 99201 && cpt_code <= 99205) || (cpt_code >= 99211 && cpt_code <= 99215))){
        if(chargeProcedures.length > 1 && !modifier_25_exist){ 
            pattern = 'false';
        }
        }
        
        form[item.control_name].setValidators(Validators.pattern(pattern),{emitEvent:false});
        form[item.control_name]['custom_message'] = item.message;
        form[item.control_name].setErrors({pattern : true,message:item.message});
        form[item.control_name].updateValueAndValidity({emitEvent:false});
    }
    setENMVisitModifierValidationRule(form,item,Validators,parentForm){
        var pattern='';
        let cpt_code = form['cpt_code'].value?form['cpt_code'].value : '';
        let modifiersList = form[item.control_name].value;
        let modifier_25_exist = false;
        let has_podiatry_code = false;
        let chargeProcedures = (parentForm && parentForm['ChargeProcedure'])? parentForm['ChargeProcedure'].value : [];
        for(let i=0;i<chargeProcedures.length;i++){
            let cptCode = chargeProcedures[i]['cpt_code'];
            if(this.podiatry_codes().includes(cptCode)){
                has_podiatry_code = true;
                break;
            }
        }
        if(has_podiatry_code && this.enm_visit_codes().includes(cpt_code)){
            for(let i=0;i<modifiersList.length;i++){
                if(modifiersList[i] == '25'){
                    modifier_25_exist = true;
                    break;
                }
            }
            if(!modifier_25_exist){ 
                pattern = 'false';
            }
        }
        
        form[item.control_name].setValidators(Validators.pattern(pattern),{emitEvent:false});
        form[item.control_name]['custom_message'] = item.message;
        form[item.control_name].setErrors({pattern : true,message:item.message});
        form[item.control_name].updateValueAndValidity({emitEvent:false});
    }
    setOfficeVisitModifierCPTsValidationRule(form,item,Validators,parentForm){
        var pattern='';
        let cpt_code = form['cpt_code'].value?form['cpt_code'].value : '';
        let modifiersList = form[item.control_name].value;
        let modifier_25_exist = false;
        let has_code = false;
        let chargeProcedures = (parentForm && parentForm['ChargeProcedure'])? parentForm['ChargeProcedure'].value : [];
        for(let i=0;i<chargeProcedures.length;i++){
            let cptCode = chargeProcedures[i]['cpt_code'];
            if(
                this.ultrasound_cpt_codes_range(cptCode) || 
                this.vaccine_cpt_codes().includes(cptCode) ||
                this.jcode_cpt_codes().includes(cptCode) ||
                this.podiatry_codes().includes(cptCode) ||
                this.contraception_cpt_codes().includes(cptCode)
                ){
                has_code = true;
                break;
            }
        }
        if(has_code && this.office_visit_codes().includes(cpt_code)){
            for(let i=0;i<modifiersList.length;i++){
                if(modifiersList[i] == '25'){
                    modifier_25_exist = true;
                    break;
                }
            }
            if(!modifier_25_exist){ 
                pattern = 'false';
            }
        }
        
        form[item.control_name].setValidators(Validators.pattern(pattern),{emitEvent:false});
        form[item.control_name]['custom_message'] = item.message;
        form[item.control_name].setErrors({pattern : true,message:item.message});
        form[item.control_name].updateValueAndValidity({emitEvent:false});
    }
    setFamilyPlanningValidationRule(form,item,Validators,parentForm){
        let is_family_planning_charge = true;
        var pattern='';
        // let icd10_codes_list = parentForm['diagnosis']? parentForm['diagnosis'].value : [];
        // let primary_icd10_code = '';
        // if(icd10_codes_list && icd10_codes_list.length>0 && icd10_codes_list[0] && icd10_codes_list[0].length>0){
        //     primary_icd10_code = icd10_codes_list[0][0]['code'];
        // }
        // let chargeProcedures = parentForm['ChargeProcedure']?parentForm['ChargeProcedure'].value : [];
        // for(let i=0;i<chargeProcedures.length;i++){
        //     let cptCode = chargeProcedures[i]['cpt_code'];
        //     if((this.family_planning_cpt_codes.indexOf(cptCode) > -1) && (this.family_planning_icd10_codes.indexOf(primary_icd10_code)>-1)){
        //         is_family_planning_charge = true;
        //         break;
        //     }
        // }
        let cpt_code = form['cpt_code'].value?form['cpt_code'].value : '';
        
        
        let modifiersList = form[item.control_name].value;
        let modifier_25_exist = false;
        let modifier_FP_exist = false;
        for(let i=0;i<modifiersList.length;i++){
            if(modifiersList[i] == '25'){
                modifier_25_exist = true;
            }
            if(modifiersList[i] == 'FP'){
                modifier_FP_exist = true;
            }
        }

        let insuranceList = parentForm['insurance_name'].value? parentForm['insurance_name'].value : [];
        let responsible_party = parentForm['responsible_party'].value;
        let plan = '';
        
        for(let i=0;i<insuranceList.length;i++){
            if(insuranceList[i]['type'] == responsible_party){
            plan = insuranceList[i];
            break;
            }
        }
        if(plan){
            let plan_name = plan['plan_name']?plan['plan_name'].toLowerCase() : '';
            let plan_category = plan['category_name']?plan['category_name'].toLowerCase() : ''; 
            if(is_family_planning_charge && !modifier_FP_exist && 
            ((plan_name.indexOf('medicaid')!== -1) || 
             (plan_name.indexOf('caresource') !== -1) ||
             (plan_name.indexOf('pshp')!== -1 || plan_name.indexOf('peach state')!==-1)
            )){
                pattern = 'false';
            }else if(is_family_planning_charge && plan_name.indexOf('amerigroup')!==-1 && 
            ((cpt_code >= 99201 && cpt_code <= 99205) || (cpt_code >= 99211 && cpt_code <= 99215)) && (!modifier_25_exist || !modifier_FP_exist)
            ){
                pattern = 'false';
            }
        }
        form[item.control_name].setValidators(Validators.pattern(pattern),{emitEvent:false});
        form[item.control_name]['custom_message'] = item.message;
        form[item.control_name].setErrors({pattern : true,message:item.message});
        form[item.control_name].updateValueAndValidity({emitEvent:false});
    }
    setParticipatingProviderValidationRule(form,item,Validators,parentForm){
        let pattern = '^((.*'+item.validation['checkValidity']+'.*))*$';
        let participating_providers = form[item.control_name].value;
        if(participating_providers && participating_providers.length>0){
            for(let i=0;i<participating_providers.length;i++){
                if(participating_providers[i]['User']['id'] == item.validation['checkValidity']){
                    pattern = '';
                    break;
                }
            }
        }else{
            pattern = '';
        }
        form[item.control_name].setValidators(Validators.pattern(pattern),{emitEvent:false});
        form[item.control_name]['custom_message'] = item.message;
        form[item.control_name].setErrors({pattern : true,message:item.message});
        form[item.control_name].updateValueAndValidity({emitEvent:false});
    }
    setEPSTDModifierValidationRule(form,item,Validators,parentForm){
        var pattern='';
        let modifiersList = form[item.control_name].value;
        let epstd_modifier_exist = false;
        let validators = [];
        for(let i=0;i<modifiersList.length;i++){
            if(item.validation && item.validation['validation'].indexOf(modifiersList[i])>-1){
                epstd_modifier_exist = true;
                break;
            }
        }
        if(item.validation['type'] && item.validation['type'] == 'valid'){
            if(epstd_modifier_exist){
                pattern = '';
            }else{
                pattern = '((.*'+item.validation['checkValidity']+'.*))*$';
                validators.push(Validators.pattern(pattern));
                validators.push(Validators.required);
            }
        }else if(item.validation['type'] && item.validation['type'] == 'invalid'){
            if(!epstd_modifier_exist){
                pattern = '';
            }else{
                pattern = '^((.*'+item.validation['checkValidity']+'.*))*$';
            }
        }
        form[item.control_name].setValidators(validators,{emitEvent:false});
        form[item.control_name]['custom_message'] = item.message;
        form[item.control_name].setErrors({pattern : true,message:item.message});
        form[item.control_name].updateValueAndValidity({emitEvent:false});
    }
    setEPSDTDiagnosisCode(form,item,Validators,parentForm){
        var pattern='';
        let diagnosisList = form[item.control_name].value;
        let epstd_diagnosis_exist = false;
        let validators = [];
        if(!item['diagnosisListViewEnabled']){
            for (let index in diagnosisList) {
                for (let i in diagnosisList[index]) {
                    if(item.validation && item.validation['validation'].toLowerCase().indexOf(diagnosisList[index][i]['icd10_code'].toLowerCase())>-1 || item.validation['validation'].toLowerCase().indexOf(diagnosisList[index][i]['code'].toLowerCase())>-1){
                        epstd_diagnosis_exist = true;
                        break;
                    }
                }
                if(epstd_diagnosis_exist){
                    break;
                }
            }
        }
        if(item.validation['type'] && item.validation['type'] == 'valid'){
            if(epstd_diagnosis_exist){
                pattern = '';
            }else{
                pattern = '((.*'+item.validation['checkValidity']+'.*))*$';
                validators.push(Validators.pattern(pattern));
                validators.push(Validators.required);
            }
        }else if(item.validation['type'] && item.validation['type'] == 'invalid'){
            if(!epstd_diagnosis_exist){
                pattern = '';
            }else{
                pattern = '^((.*'+item.validation['checkValidity']+'.*))*$';
            }
        }
        form[item.control_name].setValidators(validators,{emitEvent:false});
        form[item.control_name]['custom_message'] = item.message;
        form[item.control_name].setErrors({pattern : true,message:item.message});
        form[item.control_name].updateValueAndValidity({emitEvent:false});
    }
    setInjectionCodeValidationRule(form,item,Validators,parentForm){
        
        var pattern='';
        let cpt_code = form['cpt_code'].value?form['cpt_code'].value : '';
        let modifiersList = form[item.control_name].value;
        let modifier_UD_exist = false;
        if(this.jcode_cpt_codes().includes(cpt_code)){
            for(let i=0;i<modifiersList.length;i++){
                if(modifiersList[i] == 'UD'){
                    modifier_UD_exist = true;
                    break;
                }
            }
            if(!modifier_UD_exist){
                pattern = 'false';

            }
        }
        form[item.control_name].setValidators(Validators.pattern(pattern),{emitEvent:false});
        form[item.control_name]['custom_message'] = item.message;
        form[item.control_name].setErrors({pattern : true,message:item.message});
        form[item.control_name].updateValueAndValidity({emitEvent:false});
    }
    checkCPTValidityByFeeSchedule(form,item,Validators,parentForm){
        var validators_arr = [];
        // if(form[item.control_name].validator){
        //     validators_arr.push(form[item.control_name].validator);
        // }
        let pattern = '';
        form[item.control_name]['is_scrubber_error_exist'] = false;
        let charge_amount =  form['charge_amount'].value;
        if(item['validation'] && item['validation']['checkValidity'] && form[item.control_name] && form[item.control_name].value ){
            let cpt_code = '';
            if(form[item.control_name].value['name']){
                cpt_code = form[item.control_name].value['name'];
            }else if(form[item.control_name].value['cpt_code']){
                cpt_code = form[item.control_name].value['cpt_code'];
            }else{
                cpt_code = form[item.control_name].value;
            }
            if(typeof cpt_code == 'string' && (cpt_code.indexOf(item['validation']['checkValidity'])>-1 && charge_amount != 0.01)){
                pattern = 'false';
                form[item.control_name]['is_scrubber_error_exist'] = true;
            }
        }
        if(pattern){
            validators_arr.push(Validators.pattern(pattern));
            form[item.control_name]['custom_message'] = item.message;
            form[item.control_name].setErrors({pattern : true,message:item.message});
        }
        if(form[item.control_name]){
            if(isArray(form[item.control_name].value) && form[item.control_name].value.length == 0){
                validators_arr.push(Validators.required);
            }else if(!form[item.control_name].value){
                validators_arr.push(Validators.required);
            }
        }

        form[item.control_name].setValidators(validators_arr,{emitEvent:false});
        form[item.control_name].updateValueAndValidity({emitEvent:false});
    }
    setPsychotherapyUAModiferRule(form,item,Validators,parentForm){
        var pattern='';
        let cpt_code = form['cpt_code'].value?form['cpt_code'].value : '';
        let modifiersList = form[item.control_name].value;
        let modifier_UA_exist = false;
        if(this.psychotherapy_cpt_codes().includes(cpt_code)){
            for(let i=0;i<modifiersList.length;i++){
                if(modifiersList[i] == 'UA'){
                    modifier_UA_exist = true;
                    break;
                }
            }
            if(!modifier_UA_exist){
                pattern = 'false';
            }
        }
        form[item.control_name].setValidators(Validators.pattern(pattern),{emitEvent:false});
        form[item.control_name]['custom_message'] = item.message;
        form[item.control_name].setErrors({pattern : true,message:item.message});
        form[item.control_name].updateValueAndValidity({emitEvent:false});
    }
    setNonHospiceModifiersRule(form,item,Validators,parentForm){
        var pattern='';
        let modifiersList = form[item.control_name].value;
        let non_hospice_modifiers_exist = false;
        if(!item['validation']['is_hospice']){
            for(let i=0;i<modifiersList.length;i++){
                if(modifiersList[i] == 'GV' || modifiersList[i] == 'GW'){
                    non_hospice_modifiers_exist = true;
                    break;
                }
            }
            if(non_hospice_modifiers_exist){
                pattern = 'false';
            }
        }
        form[item.control_name].setValidators(Validators.pattern(pattern),{emitEvent:false});
        form[item.control_name]['custom_message'] = item.message;
        form[item.control_name].setErrors({pattern : true,message:item.message});
        form[item.control_name].updateValueAndValidity({emitEvent:false});
    }
    setImpactHealthPOSENMCodeValidationRule(form,item,Validators,parentForm){
        var pattern='';
        let place_of_service_id = parentForm['place_of_service_id'].value;
        let chargeProcedures = parentForm['ChargeProcedure'].value;
        let enm_cpts = ['99306','99307','99308','99309','99310'];
        for (let x = 0; x < chargeProcedures.length; x++) {
            let cpt_code = parentForm['ChargeProcedure'].at(x).get('cpt_code').value;
            if(enm_cpts.includes(cpt_code)){
                if(place_of_service_id == '11' || place_of_service_id == '13'){
                    pattern = 'false';
                    item.message = "The CPTs from range (99306 – 99310) are not billable at POS 11/13."
                }
                break;
            }
        }
        form[item.control_name].setValidators(Validators.pattern(pattern),{emitEvent:false});
        form[item.control_name]['custom_message'] = item.message;
        form[item.control_name].setErrors({pattern : true,message:item.message});
        form[item.control_name].updateValueAndValidity({emitEvent:false});
    }
    office_visit_codes(){
		let office_visits = "99201,99202,99203,99204,99205,99206,99207,99208,99209,99210,99211,99212,99213,99214,99215";
		return office_visits.split(',');
	}
    jcode_cpt_codes(){
		let jcode_cpts = "J0120,J0121,J0122,J0129,J0130,J0131,J0132,J0133,J0134,J0135,J0136,J0150,J0151,J0153,J0171,J0172,J0173,J0178,J0179,J0180,J0185,J0190,J0200,J0202,J0205,J0207,J0208,J0210,J0215,J0218,J0219,J0220,J0221,J0222,J0223,J0224,J0225,J0248,J0256,J0257,J0270,J0275,J0278,J0280,J0282,J0283,J0285,J0287,J0288,J0289,J0290,J0291,J0295,J0300,J0330,J0348,J0350,J0360,J0364,J0365,J0380,J0390,J0395,J0400,J0401,J0456,J0461,J0470,J0475,J0476,J0480,J0485,J0490,J0491,J0500,J0515,J0517,J0520,J0558,J0561,J0565,J0567,J0570,J0571,J0572,J0573,J0574,J0575,J0583,J0584,J0585,J0586,J0587,J0588,J0591,J0592,J0593,J0594,J0595,J0596,J0597,J0598,J0599,J0600,J0604,J0606,J0610,J0611,J0612,J0613,J0620,J0630,J0636,J0637,J0638,J0640,J0641,J0642,J0670,J0689,J0690,J0691,J0692,J0693,J0694,J0695,J0696,J0697,J0698,J0699,J0701,J0702,J0703,J0706,J0710,J0712,J0713,J0714,J0715,J0716,J0717,J0720,J0725,J0735,J0739,J0740,J0741,J0742,J0743,J0744,J0745,J0760,J0770,J0775,J0780,J0791,J0795,J0800,J0833,J0834,J0840,J0841,J0850,J0875,J0877,J0878,J0879,J0881,J0882,J0883,J0884,J0885,J0886,J0887,J0888,J0890,J0891,J0892,J0893,J0894,J0895,J0896,J0897,J0898,J0899,J0900,J0945,J1000,J1020,J1030,J1040,J1050,J1060,J1070,J1071,J1080,J1094,J1095,J1096,J1097,J1100,J1110,J1120,J1130,J1160,J1162,J1165,J1170,J1180,J1190,J1200,J1201,J1205,J1212,J1230,J1240,J1245,J1250,J1260,J1265,J1267,J1270,J1290,J1300,J1301,J1302,J1303,J1305,J1306,J1320,J1322,J1324,J1325,J1327,J1330,J1335,J1364,J1380,J1410,J1411,J1426,J1427,J1428,J1429,J1430,J1435,J1436,J1437,J1438,J1439,J1442,J1443,J1444,J1445,J1446,J1447,J1448,J1449,J1450,J1451,J1452,J1453,J1454,J1455,J1456,J1457,J1458,J1459,J1460,J1551,J1554,J1555,J1556,J1557,J1558,J1559,J1560,J1561,J1562,J1566,J1568,J1569,J1570,J1571,J1572,J1573,J1574,J1575,J1580,J1590,J1595,J1599,J1600,J1602,J1610,J1611,J1620,J1626,J1627,J1628,J1630,J1631,J1632,J1640,J1642,J1643,J1644,J1645,J1650,J1652,J1655,J1670,J1675,J1700,J1710,J1720,J1725,J1726,J1729,J1730,J1738,J1740,J1741,J1742,J1743,J1744,J1745,J1746,J1747,J1750,J1756,J1786,J1790,J1800,J1810,J1815,J1817,J1823,J1826,J1830,J1833,J1835,J1840,J1850,J1885,J1890,J1930,J1931,J1932,J1940,J1942,J1943,J1944,J1945,J1950,J1951,J1952,J1953,J1954,J1955,J1956,J1960,J1980,J1990,J2001,J2010,J2020,J2021,J2060,J2062,J2150,J2170,J2175,J2180,J2182,J2184,J2185,J2186,J2210,J2212,J2247,J2248,J2250,J2251,J2260,J2265,J2270,J2271,J2272,J2274,J2275,J2278,J2280,J2281,J2300,J2310,J2311,J2315,J2320,J2323,J2325,J2326,J2327,J2350,J2353,J2354,J2355,J2356,J2357,J2358,J2360,J2370,J2400,J2401,J2402,J2403,J2405,J2406,J2407,J2410,J2425,J2426,J2430,J2440,J2460,J2469,J2501,J2502,J2503,J2504,J2505,J2506,J2507,J2510,J2513,J2515,J2540,J2543,J2545,J2547,J2550,J2560,J2562,J2590,J2597,J2650,J2670,J2675,J2680,J2690,J2700,J2704,J2710,J2720,J2724,J2725,J2730,J2760,J2765,J2770,J2777,J2778,J2779,J2780,J2783,J2785,J2786,J2787,J2788,J2790,J2791,J2792,J2793,J2794,J2795,J2796,J2797,J2798,J2800,J2805,J2810,J2820,J2840,J2850,J2860,J2910,J2916,J2920,J2930,J2940,J2941,J2950,J2993,J2995,J2997,J2998,J3000,J3010,J3030,J3031,J3032,J3060,J3070,J3090,J3095,J3101,J3105,J3110,J3111,J3120,J3121,J3130,J3140,J3145,J3150,J3230,J3240,J3241,J3243,J3244,J3245,J3246,J3250,J3260,J3262,J3265,J3280,J3285,J3299,J3300,J3301,J3302,J3303,J3304,J3305,J3310,J3315,J3316,J3320,J3350,J3355,J3357,J3358,J3360,J3364,J3365,J3370,J3371,J3372,J3380,J3385,J3396,J3397,J3398,J3399,J3400,J3410,J3411,J3415,J3420,J3430,J3465,J3470,J3471,J3472,J3473,J3475,J3480,J3485,J3486,J3489,J3490,J3520,J3530,J3535,J3570,J3590,J3591,J7030,J7040,J7042,J7050,J7060,J7070,J7100,J7110,J7120,J7121,J7131,J7168,J7169,J7170,J7175,J7177,J7178,J7179,J7180,J7181,J7182,J7183,J7185,J7186,J7187,J7188,J7189,J7190,J7191,J7192,J7193,J7194,J7195,J7196,J7197,J7198,J7199,J7200,J7201,J7202,J7203,J7204,J7205,J7207,J7208,J7209,J7210,J7211,J7212,J7294,J7295,J7296,J7297,J7298,J7300,J7301,J7302,J7303,J7304,J7306,J7307,J7308,J7309,J7310,J7311,J7312,J7313,J7314,J7315,J7316,J7318,J7320,J7321,J7322,J7323,J7324,J7325,J7326,J7327,J7328,J7329,J7330,J7331,J7332,J7333,J7335,J7336,J7340,J7342,J7345,J7351,J7352,J7401,J7402,J7500,J7501,J7502,J7503,J7504,J7505,J7506,J7507,J7508,J7509,J7510,J7511,J7512,J7513,J7515,J7516,J7517,J7518,J7520,J7525,J7527,J7599,J7604,J7605,J7606,J7607,J7608,J7609,J7610,J7611,J7612,J7613,J7614,J7615,J7620,J7622,J7624,J7626,J7627,J7628,J7629,J7631,J7632,J7633,J7634,J7635,J7636,J7637,J7638,J7639,J7640,J7641,J7642,J7643,J7644,J7645,J7647,J7648,J7649,J7650,J7657,J7658,J7659,J7660,J7665,J7667,J7668,J7669,J7670,J7674,J7676,J7677,J7680,J7681,J7682,J7683,J7684,J7685,J7686,J7699,J7799,J7999,J8498,J8499,J8501,J8510,J8515,J8520,J8521,J8530,J8540,J8560,J8562,J8565,J8597,J8600,J8610,J8650,J8655,J8670,J8700,J8705,J8999,J9000,J9010,J9015,J9017,J9019,J9020,J9021,J9022,J9023,J9025,J9027,J9030,J9031,J9032,J9033,J9034,J9035,J9036,J9037,J9039,J9040,J9041,J9042,J9043,J9044,J9045,J9046,J9047,J9048,J9049,J9050,J9055,J9057,J9060,J9061,J9065,J9070,J9071,J9098,J9100,J9118,J9119,J9120,J9130,J9144,J9145,J9150,J9151,J9153,J9155,J9160,J9165,J9171,J9173,J9175,J9176,J9177,J9178,J9179,J9181,J9185,J9190,J9196,J9198,J9199,J9200,J9201,J9202,J9203,J9204,J9205,J9206,J9207,J9208,J9209,J9210,J9211,J9212,J9213,J9214,J9215,J9216,J9217,J9218,J9219,J9223,J9225,J9226,J9227,J9228,J9229,J9230,J9245,J9246,J9247,J9250,J9260,J9261,J9262,J9263,J9264,J9265,J9266,J9267,J9268,J9269,J9270,J9271,J9272,J9273,J9274,J9280,J9281,J9285,J9293,J9294,J9295,J9296,J9297,J9298,J9299,J9300,J9301,J9302,J9303,J9304,J9305,J9306,J9307,J9308,J9309,J9310,J9311,J9312,J9313,J9314,J9315,J9316,J9317,J9318,J9319,J9320,J9325,J9328,J9330,J9331,J9332,J9340,J9348,J9349,J9351,J9352,J9353,J9354,J9355,J9356,J9357,J9358,J9359,J9360,J9370,J9371,J9390,J9393,J9394,J9395,J9400,J9600,J9999";
		return jcode_cpts.split(',');
	}
    enm_visit_codes(){
		let enm_visits = "99201,99202,99203,99204,99205,99211,99212,99213,99214,99215";
		return enm_visits.split(',');
	}
    podiatry_codes(){
		let podiatryCode = "11755,11720,11721,11740,11765,28124,11750,11730,11732,11101,11100,17250,11000,11001,11720,11721,11042,11043,17110,10060,10061,16020,11420,11421,11422,28190,28192,28193,11055,11056,11057,29075,29405";
		return podiatryCode.split(',');
	}
    ultrasound_cpt_codes_range(value){
		let ranges_array = ["70010-70559","71045-71555","72020-72295","73000-73225","73501-73725","74018-74190","74210-74363","74400-74485","74710-74775","75557-75574","76506-76536","76604-76642","76700-76776","76800-76800","76801-76857","76870-76873","76881-76886","76932-76965","76975-76999","77001-77003","77011-77014","77021-77022","77261-77299","77295-77370","77371-77387","77399-77417","77423-77425","77427-77499","77520-77525","77600-77615","77620-77620","77750-77799","78012-78999","79005-79999","77046-77049","77053-77054","77061-77063","77065-77065","77071-77078","77080-77081"];
		const isInRange = this.isValueInRange(value, ranges_array);
        return isInRange;
	}
    vaccine_cpt_codes(){
		let vaccine_cpts = "91300,91301,91302,91303,91304,91305,91306,91307,91308,91309,91310,91311,91312,91313,91314,91315,91316,91317,90281,90283,90287,90291,90296,90371,90375,90376,90378,90379,90389,90393,90396,90470,90476,90477,90581,90585,90611,90619,90620,90621,90622,90625,90626,90627,90630,90632,90633,90634,90636,90644,90645,90646,90647,90648,90649,90650,90651,90653,90654,90655,90656,90657,90658,90659,90660,90661,90662,90663,90664,90665,90666,90668,90669,90670,90671,90672,90673,90674,90675,90676,90677,90680,90681,90682,90685,90686,90687,90688,90690,90691,90692,90693,90694,90696,90697,90698,90700,90701,90702,90703,90704,90705,90706,90707,90708,90710,90712,90713,90714,90715,90716,90717,90720,90721,90723,90724,90725,90726,90727,90728,90730,90731,90732,90733,90734,90735,90736,90737,90738,90739,90740,90741,90743,90744,90745,90746,90747,90748,90750,90756,90758,90759,0001A,0002A,0003A,0004A,0011A,0012A,0013A,0021A,0022A,0031A,0034A,0041A,0042A,0044A,0051A,0052A,0053A,0054A,0064A,0071A,0072A,0073A,0074A,0081A,0082A,0083A,0091A,0092A,0093A,0094A,0104A,0111A,0112A,0113A,0124A,0134A,0144A,0154A,0164A,0173A,0174A,93108,91,313";
		return vaccine_cpts.split(',');
	}
    contraception_cpt_codes(){
		let contraCode_cpts = "58301,58300,58100,57505,57500,57454,57452,11983,11982,11931,11981,11982,11983,58300,58301";
		return contraCode_cpts.split(',');
	}
    isValueInRange(value, rangesArray) {
        for (let i = 0; i < rangesArray.length; i++) {
          const rangeArray = rangesArray[i].split('-');
          const start = parseInt(rangeArray[0]);
          const end = parseInt(rangeArray[1]);
      
          if (value >= start && value <= end) {
            return true;
          }
        }
        return false;
    }
    child_vaccine_code(){
		let child_vaccine_cpts = "90460,90461,90472,90619,90620,90633,90647,90648,90651,90653,90670,90671,90681,90686,90694,90696,90697,90698,90700,90707,90710,90713,90715,90716,90723,90733,90734,90744,90749,G0010,G8483,92551,99172,99340,96110,99172,99173";
		return child_vaccine_cpts.split(',');
	}
    flu_vaccine_code(){
		let vaccine_code = "90662,90686";
		return vaccine_code.split(',');
	}
    hippa_referral_cpt_codes(){
		let hippa_referral_cpts = "99381,99382,99383,99384,99385,99391,99392,99393,99394,99395";
		return hippa_referral_cpts.split(',');
	}
    setHippaReferralCodeValidationRule(form,item,Validators,parentForm,impactBy){
        let cpt_code = form['cpt_code'].value?form['cpt_code'].value : '';
        let visit_type = parentForm['encounter_visit_type'].value?parentForm['encounter_visit_type'].value : ''
        let chargeProcedures = (parentForm && parentForm['ChargeProcedure'])? parentForm['ChargeProcedure'].value : [];

        var selectedInsValues = parentForm.insurance_name.value;
        let responsibe_party = parentForm.responsible_party.value;
        let plan = {};
        for (let i in selectedInsValues) {
          if (selectedInsValues[i].type == responsibe_party) {
            plan = selectedInsValues[i];
            break;
          }
        }
        let responsible_plan_name : string = plan['plan_name']?plan['plan_name'].toLowerCase() : '';
        let plan_category : string = plan['category_name']?plan['category_name'].toLowerCase() : ''; 
        let plan_category_id : string = plan['category']?plan['category'] : ''; 
        if(impactBy == 'cpt_code'){
            if(this.hippa_referral_cpt_codes().includes(cpt_code) && (visit_type == 'well_child_visit' || visit_type == 'well_child_visit_new') &&
                (responsible_plan_name.toLowerCase() == 'medicaid' || responsible_plan_name.toLowerCase() == 'medicaid mc')
            ){
                var validators_arr = [];
                if(form[item.control_name].validator){
                    validators_arr.push(form[item.control_name].validator);
                }
                validators_arr.push(Validators.required);
                form[item.control_name].setValidators(validators_arr);
                form[item.control_name].setErrors({required : true});
                if(form[item.control_name].value == false)
                    form[item.control_name].setValue(null);
            }else{
                form[item.control_name].setValidators([]);
            }
            form[item.control_name].updateValueAndValidity({emitEvent:false});
        }else{
                for(let i=0;i<chargeProcedures.length;i++){
                    let cptCode = parentForm['ChargeProcedure'].at(i).get('cpt_code').value;       
                    let cptFormGroup = parentForm['ChargeProcedure'].at(i)
                    if(this.hippa_referral_cpt_codes().includes(cptCode) && (visit_type == 'well_child_visit' || visit_type == 'well_child_visit_new') &&
                    (responsible_plan_name.toLowerCase() == 'medicaid' || plan_category_id == '3981')
                    ){
                        var validators_arr = [];
                        if(cptFormGroup.controls[item.control_name].validator){
                            validators_arr.push(cptFormGroup.controls[item.control_name].validator);
                        }
                        validators_arr.push(Validators.required);
                        cptFormGroup.controls[item.control_name].setValidators(validators_arr);
                        cptFormGroup.controls[item.control_name].setErrors({required : true});
                        if(cptFormGroup.controls[item.control_name].value == false)
                            cptFormGroup.controls[item.control_name].setValue(null);
            
                    }else{
                        cptFormGroup.controls[item.control_name].setValidators([]);
                    }
                    cptFormGroup.controls[item.control_name].updateValueAndValidity({emitEvent:false});
                }
            
        }
    }
    checkNDCValidityForJCodes(form,item,Validators,parentForm){
        let cpt_code = form['cpt_code'].value?form['cpt_code'].value : '';
        let ndc_code = form[item.control_name].value?form[item.control_name].value : '';
        if(cpt_code && cpt_code.charAt(0).toLowerCase() == 'j' && !ndc_code){
            var validators_arr = [];
            if(form[item.control_name].validator){
                validators_arr.push(form[item.control_name].validator);
            }
            validators_arr.push(Validators.required);
            form[item.control_name].setValidators(validators_arr);
            form[item.control_name].setErrors({required : true});
            form[item.control_name]['custom_message'] = 'NDC code is required for JCode ' + cpt_code + '.' ;
            if(form[item.control_name].value == false)
                form[item.control_name].setValue(null);
            
            form[item.control_name].updateValueAndValidity({emitEvent:false});
        }
    }
    checkPolicyNumberValidity(form,item,Validators,parentForm){
        let relationship = form['subscriber_relationship'].value;
        let ctrl_name = relationship == 18? 'policy_number' : 'subscriber_policy_number';
        let payer_id = item.validation['payer_id'];
        let policy_no = form[ctrl_name].value;
        let pattern = '';
        if ((payer_id === '59322' || payer_id === '00590') && !/^[a-zA-Z]{3}/.test(policy_no)) {
            pattern = 'false';
        } else if (payer_id === '77082' && !/^\d{9}$/.test(policy_no)) {
            pattern = 'false';
        }
        var validators_arr = [];
        validators_arr.push(Validators.required);
        validators_arr.push(Validators.pattern(pattern));
        form[ctrl_name].setValidators(validators_arr,{emitEvent:false});
        (form[ctrl_name] as any)['is_scrubber_error_exist'] = true;
        (form[ctrl_name] as any)['custom_message'] = item.message;

        form[ctrl_name].setErrors({pattern : true,message:item.message});
        form[ctrl_name].updateValueAndValidity({emitEvent:false});
        
    }
    checkAddressWithoutSpecialCharacters(form, item, Validators, parentForm) {
        let value = form[item.control_name].value;
        const specialCharPattern = /[\^*~:]/;
        // Clone the originalValidators to avoid modifying the reference
        let v = form[item.control_name]['originalValidators'] 
                ? [...form[item.control_name]['originalValidators']] 
                : [];
        form[item.control_name].clearValidators();
        form[item.control_name].updateValueAndValidity({ emitEvent: false });
        if (specialCharPattern.test(value)) {
            let patern = 'false';
            v.push(Validators.pattern(patern));
            form[item.control_name].setErrors({ pattern: true, message: item.message });
            form[item.control_name]['is_scrubber_error_exist'] = true;
            form[item.control_name]['custom_message'] = item.message;
        } else {
            form[item.control_name]['is_scrubber_error_exist'] = false;
            form[item.control_name]['custom_message'] = "";
        }
        form[item.control_name].setValidators(v, { emitEvent: false });
        form[item.control_name].updateValueAndValidity({ emitEvent: false });
    }
    psychotherapy_cpt_codes(){
		let psycho_codes = "90791,90972,90832,90834,90837";
		return psycho_codes.split(',');
	}
}