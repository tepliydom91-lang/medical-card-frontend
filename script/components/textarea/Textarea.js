class Textarea {
    constructor ({name,label,id,placeholder,value}) {
        this.name = name;
        this.textareaText = label;
        this.id = id;
        this.placeholder = placeholder;
        this.value = value || ''
    }

    render () {
        this.divTextarea = document.createElement('div');

        this.label = document.createElement('label');
        this.label.textContent = this.textareaText;

        this.textarea = document.createElement('textarea');
        this.textarea.id = this.id;
        this.textarea.placeholder = this.placeholder;
        this.textarea.name = this.name;
        this.textarea.value = this.value

        this.divTextarea.append(this.label,this.textarea)

        return this.divTextarea;
    }
}

export default Textarea