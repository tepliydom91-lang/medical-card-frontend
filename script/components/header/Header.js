import Button from "../button/Button.js";
import { createCardModal, signInModal, signUpModal } from '../modal/Modal.js'
import api from "../../API/api.js";

class Header {
    constructor() {
        this.button = null;
    }
    render() {
        this.header = document.createElement('header');
        const buttonWrapper = document.createElement('div')
        buttonWrapper.id = 'buttonWrapper'

        if (api.token) {
            const userLabel = document.createElement('span');
            userLabel.className = 'header-user';
            userLabel.textContent = api.user?.name || '';
            buttonWrapper.append(userLabel);

            this.button = new Button({
                title: 'create card',id:'create-card', className: 'signin', onClick: () => {
                    createCardModal.modalOpen()
                }
            })
            buttonWrapper.append(this.button.render())

            this.button = new Button({
                title: 'Log out',
                id: 'headerLogout',
                className: 'logout',
                onClick: () => {
                    localStorage.removeItem('token');
                    api.token = null;
                    api.user = null;
                    window.location.reload();
                }
            })
            buttonWrapper.append(this.button.render())
        }

        if (!api.token) {
            this.button = new Button({
                title: 'Sign in',id:'headerSignin', className: 'signin', onClick: () => {

                    signInModal.modalOpen()

            } })

            buttonWrapper.append(this.button.render())
            this.button = new Button({
                title: 'Sign up',id:'headerSignup', className: 'signin', onClick: () => {

                    signUpModal.modalOpen()

            } })
            buttonWrapper.append(this.button.render())
        }



        
        this.header.insertAdjacentHTML('beforeend',
            `  
                <a href="/">
                    <img width="224" height="56" src="./images/medical-card-logo.svg" alt="Medical Card"/>
                </a>
            `
        )
        this.header.append(buttonWrapper)
        
        return this.header
    }
}

export default new Header()
