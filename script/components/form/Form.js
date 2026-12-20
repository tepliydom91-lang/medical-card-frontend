import { clearFormErrors } from "../../utils/formErrors.js";

class Form {
    constructor({inputs,buttons,textarea,selects,onSubmit}) {
        this.inputs = inputs || [];
        this.buttons = buttons || [];
        this.textarea = textarea || [];
        this.selects = selects || [];
        this.onSubmit = onSubmit;
    }

   render () {
     this.form = document.createElement('form');
     this.form.noValidate = true;

     this.form.addEventListener('submit', this.onSubmit)
     this.form.addEventListener('input', () => clearFormErrors(this.form));
     this.form.addEventListener('change', () => clearFormErrors(this.form));

     this.inputs.forEach(element => this.form.append(element));

     this.selects.forEach(element => this.form.append(element))
     
     this.buttons.forEach(element => this.form.append(element));

     return this.form
   }
}

export default Form