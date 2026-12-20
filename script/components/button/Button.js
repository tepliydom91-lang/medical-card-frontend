class Button {
    constructor({ title, id, className, onClick, type = 'button', disabled = false }) {
        this.title = title;
        this.className = className;
        this.onClick = onClick;
        this.type = type;
        this.id = id;
        this.disabled = disabled;
    }
    render() {
        this.button = document.createElement('button');
        this.button.id = this.id;
        this.button.textContent = this.title;
        this.button.className = this.className;
        this.button.disabled = this.disabled;
        this.button.addEventListener('click', this.onClick)
        return this.button
    }
}

export default Button