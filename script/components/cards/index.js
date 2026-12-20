import Button from "../button/Button.js"
import api from "../../API/api.js"
import { deleteCardModal, updateCardModal } from "../modal/Modal.js";

class Cards {
    constructor() {
        this.data = null;
        this.onSave = null;
        this._id = null;
        this.parent = document.querySelector('#root')
        this.noData = document.createElement('div')
        this.noData.textContent = 'No date available'
        this.noData.id = 'noData'
    }

    updateCards(card) {
        this.cards = {
            ...this.cards,
            [card.id]: card
        }
    }

    set id(id) {
        this._id = id
        return this._id
    }

    get id() {
        return this._id
    }

    render(data) {
        if (!data) {
           return 
        }
        if (!data.length) {
            this.ul.innerHTML = '';
            this.parent.append(this.noData)
            return
        } 

        const divNoData = document.getElementById('noData')

          if (divNoData) {
            divNoData.remove()
        }

        this.cards = data.reduce((acc, curr) => {
            acc[curr.id] = curr;
            return acc;
        }, {});

        this.cardsId = data.map(card => card.id);

        if (!this.ul) {
            this.ul = document.createElement('ul');
        }
        this.ul.innerHTML = '';

        this.cardsId.forEach(id => {
            const card = this.renderCard(id)
            this.ul.append(card)

        });

        this.parent.append(this.ul);
    }

    updateRender(id) {
        const card = document.getElementById(`item-${id}`)
        const updatedCard = this.renderCard(id)

        card.replaceWith(updatedCard)
    }

    renderCard(id) {
        const card = this.cards[id]

        const li = document.createElement('li');

        li.id = `item-${id}`;

        // Добавлено: кратко и понятно показываем данные пациента и специальность врача.
        const summary = document.createElement('div');
        summary.className = 'card-summary';

        const patientName = document.createElement('h3');
        patientName.className = 'card-summary-name';
        patientName.textContent = card.fullName || 'Patient name not provided';

        const doctorLine = document.createElement('p');
        doctorLine.className = 'card-summary-doctor';

        const doctorLabel = document.createElement('span');
        doctorLabel.className = 'card-summary-label';
        doctorLabel.textContent = 'Attending physician';

        const doctorSpecialties = {
            cardiolog: 'Cardiologist',
            dantist: 'Dentist',
            terapevt: 'General practitioner',
        };
        const doctorSpecialty = document.createElement('span');
        doctorSpecialty.className = 'card-summary-specialty';
        doctorSpecialty.textContent =
            doctorSpecialties[card.doctor?.doctor] || card.doctor?.doctor || 'Not specified';

        doctorLine.append(doctorLabel, doctorSpecialty);
        summary.append(patientName, doctorLine);
        li.append(summary);

        const showMore = new Button({
            title: 'show more',
            id: `show-more-${id}`,
            className: 'show-more',
            type: 'button',
            onClick: async (e) => {
                const button = e.target
                
                if (button.textContent === 'show more') {
                    button.textContent = 'hidden'
                    const response = await api.getById('getCards', id);

                    // Добавлено: отображаем подписанные поля, данные по специальности и бейдж приоритета.
                    const div = document.createElement('div');
                    div.id = id;
                    div.className = 'card-details';

                    const doctor = typeof response.doctor === 'string'
                        ? response.doctor
                        : response.doctor?.doctor;
                    const fields = [
                        ['Goal', response.goal],
                        ['Description', response.description],
                        ['Priority', response.priority],
                        ['Doctor', doctor],
                    ];

                    if (doctor === 'dantist') {
                        fields.push(['Last visit date', response.lastVisitDate]);
                    } else if (doctor === 'cardiolog') {
                        fields.push(
                            ['Blood pressure', response.bloodPressure],
                            ['Body mass index', response.bmi],
                            ['Cardiovascular disease history', response.cardiovascularDiseaseHistory],
                            ['Age', response.age],
                        );
                    } else if (doctor === 'terapevt') {
                        fields.push(['Age', response.age]);
                    }

                    fields.forEach(([label, value]) => {
                        const row = document.createElement('p');
                        const fieldLabel = document.createElement('span');
                        const fieldValue = document.createElement('span');

                        fieldLabel.className = 'card-details-label';
                        fieldLabel.textContent = label;
                        fieldValue.className = 'card-details-value';
                        const isPriority = label === 'Priority';
                        const priorityLabels = {
                            low: 'Low',
                            normal: 'Normal',
                            high: 'High',
                        };

                        if (isPriority && priorityLabels[value]) {
                            fieldValue.classList.add('priority-badge', `priority-${value}`);
                            fieldValue.textContent = priorityLabels[value];
                        } else {
                            fieldValue.textContent = value === null || value === undefined || value === ''
                            ? 'Not provided'
                            : value;
                        }

                        row.append(fieldLabel, fieldValue);
                        div.append(row);
                    });

                    li.append(div)

                } else {
                    const showMoreDiv = document.getElementById(id)
                    showMoreDiv.remove()
                    button.textContent = 'show more'
                }

            }
        }).render();

        const deleteBtn = new Button({
            title: 'delete',
            id: `delete-${id}`,
            className: 'delete',
            type: 'button',
            onClick: () => {
                this._id = id
                // deleteCardModal.id = this._id;
                deleteCardModal.modalOpen()
            }
        }).render();


        const update = new Button({
            title: 'update',
            id: `update-${id}`,
            className: 'update',
            type: 'button',
            onClick: async () => {
                const card = await api.getById('getCards', id);

                this._id = id;
                
                const form = updateCardModal.modal.querySelector('form');
                const doctorSelect = form.querySelector('[name="doctor"]');

                doctorSelect.value = card.doctor.doctor;
                doctorSelect.dispatchEvent(new Event('change', { bubbles: true }));

                for (const [name, value] of Object.entries(card)) {
                    if (name === 'doctor') continue;

                    const field = form.elements.namedItem(name);
                    if (field) field.value = value ?? '';
                }
                updateCardModal.cardId = id;
                updateCardModal.modalOpen();
            }
        }).render();

        li.append(showMore, deleteBtn, update);

        return li
    }

    addCard(card) {
        // Добавлено: создаём список при необходимости и сразу добавляем в него новую карточку.
        if (!this.ul) {
            this.ul = document.createElement('ul');
            this.parent.append(this.ul);
        }

        this.updateCards(card)
        if (!this.cardsId) {
            this.cardsId = [];
        }

        if (!this.cardsId.includes(card.id)) {
            this.cardsId.push(card.id);
            this.ul.append(this.renderCard(card.id));
        }
    }

    deleteCard(cardId) {
        const cards = {
            ...this.cards,
        }

        this.cardsId = this.cardsId.filter(card => card !== cardId)

        delete cards[cardId];

        this.cards = cards;

        document.getElementById(`item-${cardId}`).remove()

    }

    updateCard(card) {
        this.updateCards(card)
    }
    getCardById(card) {
        this.updateCards(card)
    }
}

export const cardList = new Cards()
