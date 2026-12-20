import Button from "../button/Button.js";
import { createCardModal, signInModal } from '../modal/Modal.js'
import api from "../../API/api.js";

class Header {
    constructor() {
        this.button = null;
    }
    render() {
        this.header = document.createElement('header');

        if (api.token) {
            this.button = new Button({
                title: 'create card',id:'create card', className: 'signin', onClick: () => {
                    createCardModal.modalOpen()
                }
            })
        }



        if (!api.token) {
            this.button = new Button({
                title: 'Sign in',id:'headerSignin', className: 'signin', onClick: () => {

                    signInModal.modalOpen()

            } })

        }

        
        // Добавлено: используем собственный SVG-логотип Medical Card в шапке.
        this.header.insertAdjacentHTML('beforeend',
            `  
                <a href="/">
                    <img width="224" height="56" src="./images/medical-card-logo.svg" alt="Medical Card"/>
                </a>
            `
        )
        this.header.append(this.button.render())
    
        return this.header
    }
}

export default new Header()

    // using in Header
//  class container {
    // <div>
        // href 
        //button modal
    // <div/>
//  }