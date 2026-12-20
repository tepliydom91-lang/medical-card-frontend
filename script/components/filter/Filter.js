class Filter { 
    constructor({content}) {
        this.content = content
    }
    
    render() {
        const section = document.createElement('section')
        section.className = 'filter';
        section.append(this.content)
        return section;
    }
}

export default Filter