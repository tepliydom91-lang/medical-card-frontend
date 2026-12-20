class Select {
    constructor({ name, id, labelText, options,onChange,value}) {
        this.name = name;
        this.id = id;
        this.labelText = labelText
        this.options = options
        this.onChange = onChange
        this.value = value || ''
    }

    render () {
        this.divSelect = document.createElement('div');

        this.label = document.createElement('label');
        this.label.textContent = this.labelText;

        this.select = document.createElement('select');
        this.select.id = this.id;
        this.select.name = this.name;
        this.select.value = this.value

        this.divSelect.append(this.label,this.select)

        this.options.forEach(element => {
            const option = document.createElement('option')
            option.value = element.value
            option.textContent = element.text
            this.select.append(option)
        });

        this.select.addEventListener('change', this.onChange)
        return this.divSelect
    }
}

export default Select