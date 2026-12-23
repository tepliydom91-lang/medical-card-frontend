import Button from "../button/Button.js";
import Form from "../form/Form.js";
import Input from "../input/Input.js";
import api from "../../API/api.js";
import createFilter from "../../utils/createFilter.js";
import Select from "../select/Select.js";
import Textarea from "../textarea/Textarea.js";
import { cardList } from "../cards/index.js";
import pagination from "../pagination/Pagination.js";
import { showFormError } from "../../utils/formErrors.js";

class Modal {
    constructor({ title, content }) {
        this.title = title;
        this.content = content;
    }
    render() {
        this.modal = document.createElement('div');
        this.modal.className = 'modal-overlay'
        this.divModal = document.createElement('div')
        this.divModal.className = 'modal-box';

        this.modal.append(this.divModal);

        this.modal.addEventListener('click', () => {
            this.modalClose();
        });

        this.divModal.addEventListener('click', (e) => {
            e.stopPropagation();
        });

        this.button = new Button({ title: 'x', className: 'modal-close', id: 'modalClose', onClick: this.modalClose.bind(this) })
        this.divModal.append(this.button.render())
        this.divModal.insertAdjacentHTML('beforeend', `
                <h2>${this.title}</h2>
            `)
        this.divModal.append(this.content.render())

        return this.modal
    }

    modalOpen() {
        this.modal.classList.add('show')
    }
    modalClose() {
        this.modal.classList.remove('show')
    }
}

function renderAuthenticatedButtons() {
    const buttonWrapper = document.querySelector('#buttonWrapper');
    buttonWrapper.innerHTML = '';
    const userLabel = document.createElement('span');
    userLabel.className = 'header-user';
    userLabel.textContent = api.user?.name || '';

    buttonWrapper.append(
        userLabel,
        new Button({
            title: 'Create card',
            id: 'create-card',
            className: 'signin',
            onClick: () => createCardModal.modalOpen(),
        }).render(),
        new Button({
            title: 'Log out',
            id: 'headerLogout',
            className: 'logout',
            onClick: () => {
                localStorage.removeItem('token');
                api.token = null;
                api.user = null;
                window.location.reload();
            },
        }).render()
    );
}

const signInModal = new Modal({
    title: 'Sign in', content: new Form({
        inputs: [
            new Input({ name: 'email', label: 'Email', id: 'email', type: 'email', placeholder: 'email' }).render(),
            new Input({ name: 'password', label: 'Password', id: 'password', type: 'password', placeholder: 'password' }).render()
        ], buttons: [
            new Button({ title: 'Sign In', className: '', id: 'signIn', type: 'submit' }).render(),
            new Button({
                title: 'Cancel', className: '', id: 'cancel', onClick: (e) => {
                    e.preventDefault();
                    signInModal.modalClose();
                }
            }).render()],
        onSubmit: async (e) => {
            e.preventDefault();
            try {
                const inputs = e.target.querySelectorAll('input')
                const formData = [...inputs].reduce((acc, curr) => {
                    acc[curr.name] = curr.value;
                    return acc
                }, {})

                await api.auth(formData, "signin")
                signInModal.modalClose()
                renderAuthenticatedButtons();
                createFilter()
                const { data, pagination: dataPagination } = await api.getData("getCards", {
                    limit: 9,
                    page: 1,
                });
                cardList.render(data);
                pagination.update(dataPagination);
            } catch (error) {
                showFormError(e.target, error);
            }
        }
    })
});
const signUpModal = new Modal({
    title: 'Sign up', content: new Form({
        inputs: [
            new Input({ name: 'name', label: 'Full Name', id: 'name', type: 'text', placeholder: 'Full Name' }).render(),
            new Input({ name: 'email', label: 'Email', id: 'email', type: 'email', placeholder: 'email' }).render(),
            new Input({ name: 'password', label: 'Password', id: 'password', type: 'password', placeholder: 'password' }).render(),
            new Input({ name: 'confirmPassword', label: 'Confirm password', id: 'confirmPassword', type: 'password', placeholder: 'Confirm password' }).render()
        ], buttons: [
            new Button({ title: 'Sign Up', className: '', id: 'signUp', type: 'submit' }).render(),
            new Button({
                title: 'Cancel', className: '', id: 'cancel', onClick: (e) => {
                    e.preventDefault();
                    signUpModal.modalClose();
                }
            }).render()],
        onSubmit: async (e) => {
            e.preventDefault();
            try {
                const inputs = e.target.querySelectorAll('input')
                const formData = [...inputs].reduce((acc, curr) => {
                    acc[curr.name] = curr.value;
                    return acc
                }, {})
                if(formData.password !== formData.confirmPassword ) {
                    showFormError(e.target,{ errors:['Passwords do not match.']}) 
                    return
                }
                await api.auth(formData, "signup")
                signUpModal.modalClose()
                renderAuthenticatedButtons();

                createFilter()
                const { data, pagination: dataPagination } = await api.getData("getCards", {
                    limit: 9,
                    page: 1,
                });
                cardList.render(data);
                pagination.update(dataPagination);
            } catch (error) {
                showFormError(e.target, error);
            }
        }
    })
});

const deleteCardModal = new Modal({
    title: 'Are you sure?',
    content: new Form({
        onSubmit: async (e) => {
            e.preventDefault()
            try {
                const id = cardList.id
                await api.deleteData("deleteCard", id)
                cardList.deleteCard(id)
                deleteCardModal.modalClose()
            } catch (error) {
                showFormError(e.target, error);
            }

        },
        buttons: [
            new Button({ title: 'Delete card', className: "", type: 'submit', id: 'deleteCardModal' }).render(),
            new Button({
                title: 'Cancel', className: "", type: 'button', id: 'closeCardModal', onClick: (e) => {
                    e.preventDefault();
                    deleteCardModal.modalClose();
                }
            }).render()
        ]


    })
})

const updateCardModal = new Modal({
    title: "Update medical card",
    content: new Form({
        onSubmit: async function (e) {
            e.preventDefault()

            try {
                const inputs = e.target.querySelectorAll('input')
                const textareas = e.target.querySelectorAll('textarea')
                const selects = e.target.querySelectorAll('select')

                const formData = [...inputs, ...textareas, ...selects].reduce((acc, curr) => {
                    acc[curr.name] = curr.value
                    return acc
                }, {})
                const id = updateCardModal.cardId;
                const data = await api.putData(formData, 'updateCard', id)

                cardList.updateCards(data)
                cardList.updateRender(data.id)
                updateCardModal.modalClose();
            } catch (error) {
                showFormError(e.target, error);
            }
        },


        selects: [
            new Select({
                name: 'doctor', id: 'doctor', labelText: 'Select a doctor',
                onChange: (e) => {

                    let div = document.querySelector('.createCardWrapper')

                    if (div) {
                        div.innerHTML = ''
                    } else {
                        div = document.createElement('div')

                        div.className = 'createCardWrapper'
                    }


                    const visitDate = new Input({name:"visitDate",label:'Visit Date',id: 'visit', type:'date',}).render()
                    const goal = new Input({ name: 'goal', label: "Goal", id: 'goal', type: "text", placeholder: 'goal' }).render()
                    const fullName = new Input({ name: "fullName", label: 'Full name', id: "fullName", placeholder: 'Full name', type: 'text' }).render()
                    const description = new Textarea({ name: "description", label: "Description", id: "descDocror", placeholder: "description" }).render()
                    const priority = new Select({
                        name: 'priority', id: "priority", labelText: "Priority", options: [
                            { value: 'low', text: 'Low' },
                            { value: 'normal', text: 'Normal' },
                            { value: 'high', text: 'High' }
                        ]
                    }).render()

                    div.append(goal, fullName, description, priority, visitDate)

                    switch (e.target.value) {
                        case "cardiolog":
                            const bloodPressure = new Input({ name: 'bloodPressure', label: "Blood Pressure", id: 'BloodPressure', type: "text", placeholder: 'Blood Pressure' }).render()
                            const bmi = new Input({ name: 'bmi', label: "Body Mass Index", id: 'bmi', type: "text", placeholder: 'Body Mass Index' }).render()
                            const cardiovascularDiseaseHistory = new Input({ name: 'cardiovascularDiseaseHistory', label: "History of Cardiovascular Disease", id: 'cardiovascularDiseaseHistory', type: "text", placeholder: 'History of Cardiovascular Disease' }).render()
                            const age = new Input({ name: 'age', label: "Age", id: 'age', type: "number", placeholder: 'Age' }).render()


                            div.append(bloodPressure, bmi, cardiovascularDiseaseHistory, age)

                            break;
                        case "dantist":
                            const lastVisitDate = new Input({ name: 'lastVisitDate', label: "Last Visit Date", id: 'lastVisitDate', type: "date", placeholder: 'Last Visit Date' }).render()

                            div.append(lastVisitDate)

                            break;
                        case "terapevt":
                            const ageTerapevt = new Input({ name: 'age', label: "Age", id: 'age', type: "number", placeholder: 'Age' }).render()

                            div.append(ageTerapevt)

                            break;
                    }

                    e.target.after(div)

                }, options: [
                    { value: '', text: 'Choose a doctor' },
                    { value: 'cardiolog', text: 'Cardiologist' },
                    { value: 'dantist', text: 'Dentist' },
                    { value: 'terapevt', text: 'General practitioner' }
                ],
            }
            ).render(),

        ],
        buttons: [
            new Button({ title: 'Save changes', className: "", type: 'submit', id: 'createDoctor' }).render(),
            new Button({
                title: 'Cancel', className: "", type: 'button', id: 'closeDoctor', onClick: (e) => {
                    e.preventDefault();
                    updateCardModal.modalClose();
                }
            }).render()
        ]
    })
})

const createCardModal = new Modal({
    title: 'Create medical card', content: new Form({
        onSubmit: async function (e) {
            e.preventDefault()
            try {
                const inputs = e.target.querySelectorAll('input')
                const textareas = e.target.querySelectorAll('textarea')
                const selects = e.target.querySelectorAll('select')

                const formData = [...inputs, ...textareas, ...selects].reduce((acc, curr) => {
                    acc[curr.name] = curr.value
                    return acc
                }, {})
                const form = e.currentTarget;
                const data = await api.postData(formData, 'cards/create')
                cardList.addCard(data)
                form.reset();
                form.querySelector('[name="doctor"]').value = '';
                form.querySelector('.createCardWrapper')?.remove();
                createCardModal.modalClose();

            } catch (error) {
                showFormError(e.target, error);
            }
        },
        selects: [
            new Select({
                name: 'doctor', id: 'doctor', labelText: 'Select a doctor', onChange: (e) => {

                    let div = document.querySelector('.createCardWrapper')

                    if (div) {
                        div.innerHTML = ''
                    } else {
                        div = document.createElement('div')

                        div.className = 'createCardWrapper'
                    }


                    const visitDate = new Input({ name:"visitDate", label: 'Visit Date', id: 'visit', type: 'date', }).render()
                    const goal = new Input({ name: 'goal', label: "Goal", id: 'goal', type: "text", placeholder: 'goal' }).render()
                    const fullName = new Input({ name: "fullName", label: 'Full name', id: "fullName", placeholder: 'Full name', type: 'text' }).render()
                    const description = new Textarea({ name: "description", label: "Description", id: "descDocror", placeholder: "description" }).render()
                    const priority = new Select({
                        name: 'priority', id: "priority", labelText: "Priority", options: [
                            { value: 'low', text: 'Low' },
                            { value: 'normal', text: 'Normal' },
                            { value: 'high', text: 'High' }
                        ]
                    }).render()

                    div.append(goal, fullName, description, priority, visitDate)

                    switch (e.target.value) {
                        case "cardiolog":
                            const bloodPressure = new Input({ name: 'bloodPressure', label: "Blood Pressure", id: 'BloodPressure', type: "text", placeholder: 'Blood Pressure' }).render()
                            const bmi = new Input({ name: 'bmi', label: "Body Mass Index", id: 'bmi', type: "text", placeholder: 'Body Mass Index' }).render()
                            const cardiovascularDiseaseHistory = new Input({ name: 'cardiovascularDiseaseHistory', label: "History of Cardiovascular Disease", id: 'cardiovascularDiseaseHistory', type: "text", placeholder: 'History of Cardiovascular Disease' }).render()
                            const age = new Input({ name: 'age', label: "Age", id: 'age', type: "number", placeholder: 'Age' }).render()


                            div.append(bloodPressure, bmi, cardiovascularDiseaseHistory, age)

                            break;
                        case "dantist":
                            const lastVisitDate = new Input({ name: 'lastVisitDate', label: "Last Visit Date", id: 'lastVisitDate', type: "date", placeholder: 'Last Visit Date' }).render()

                            div.append(lastVisitDate)

                            break;
                        case "terapevt":
                            const ageTerapevt = new Input({ name: 'age', label: "Age", id: 'age', type: "number", placeholder: 'Age' }).render()

                            div.append(ageTerapevt)

                            break;
                    }

                    e.target.before(div)

                }, options: [
                    { value: '', text: 'Choose a doctor' },
                    { value: 'cardiolog', text: 'Cardiologist' },
                    { value: 'dantist', text: 'Dentist' },
                    { value: 'terapevt', text: 'General practitioner' }
                ]
            }).render(),

        ],
        buttons: [
            new Button({ title: 'Create card', className: "", type: 'submit', id: 'createDoctor',onClick: (e) =>{

            } }).render(),
            new Button({
                title: 'Cancel', className: "", type: 'button', id: 'closeDoctor', onClick: (e) => {
                    e.preventDefault();
                    createCardModal.modalClose();

                }
            }).render()
        ]
    })
})

export {
    signInModal,
    createCardModal,
    deleteCardModal,
    updateCardModal,
    signUpModal
}