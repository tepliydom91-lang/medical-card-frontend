class Input {
    constructor ({name,label,id,placeholder,type ='text',value}) {
        this.name = name;
        this.labelText = label;
        this.id = id;
        this.placeholder = placeholder;
        this.type = type;
        this.value = value || ''
    }

    render () {
        this.divInput = document.createElement('div');

        this.label = document.createElement('label');
        this.label.textContent = this.labelText;
        this.label.htmlFor = this.id;

        this.input = document.createElement('input');
        this.input.id = this.id;
        this.input.type = this.type;
        this.input.placeholder = this.placeholder;
        this.input.name = this.name;
        this.input.value = this.value

        this.divInput.append(this.label,this.input)

        return this.divInput;
    }
}

export default Input