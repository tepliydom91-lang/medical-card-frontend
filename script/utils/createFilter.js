import Button from "../components/button/Button.js"
import Form from "../components/form/Form.js"
import Input from "../components/input/Input.js"
import Select from "../components/select/Select.js"
import Filter from "../components/filter/Filter.js"
import pagination from "../components/pagination/Pagination.js"
import api from "../API/api.js"
// Добавлено: отображение ошибок запроса фильтра в форме.
import { showFormError } from "./formErrors.js";
import { cardList } from "../components/cards/index.js"

function createFilter() {
    const header = document.querySelector('header')
    const statusInput = new Input({ name: 'status', label: 'Status', id: 'status', type: 'checkbox' }).render();
    statusInput.className = 'filter-status';
    const form = new Form({
        inputs:
            [new Input({ name: 'search', label: 'Search', id: 'search', placeholder: 'Search cards' }).render(),
            statusInput
            ],
        selects: [
            new Select({
                name: 'priority', id: 'priority', value: '', labelText: 'Priority',
                options: [
                    { value: '', text: "Choose" },
                    { value: 'high', text: 'High' },
                    { value: 'normal', text: 'Normal' },
                    { value: 'low', text: 'Low' },

                ]
            }).render()
        ],
        buttons: [
            new Button({
                title: 'Clear filters', id: 'clearSearch', className: 'clear-filter', type: 'button', onClick:async (e) => {
                    e.preventDefault();
                    const { data, pagination: dataPagination } = await api.getData('getCards', { limit: 9, page: 1 })
                    cardList.render(data)
                    pagination.update(dataPagination)
                    document.getElementById('search').value = ''
                    document.getElementById('status').checked = false
                    document.getElementById('priority').value = ''
                }
            }).render(),
            new Button({
                title: 'Apply filters', id: 'submitFilter', className: 'submitFilter', type:'submit'
            }).render()
        ],
        onSubmit: async function (e) {
            e.preventDefault()
            try {
                const inputs = e.target.querySelectorAll('input')
                const selects = e.target.querySelectorAll('select')
                const formData = [...inputs, ...selects].reduce((acc, cur) => {
                    if (cur.type === 'checkbox') {
                        acc[cur.name] = cur.checked
                        return acc
                    }
                    acc[cur.name] = cur.value
                    return acc
                }, {})
                const data = await api.getDataSearch('search', formData)
                pagination.setSearchResults(data)

            } catch (error) {
                showFormError(e.target, error);
            }
        }
    }).render()

    form.id = 'cardFilterForm';

    const filter = new Filter({ content: form }).render();
    filter.hidden = true;
    const toggleButton = new Button({
        title: 'Show filters',
        id: 'toggleFilter',
        className: 'filter-toggle',
        onClick: (event) => {
            const isHidden = !filter.hidden;
            filter.hidden = isHidden;
            event.currentTarget.textContent = isHidden ? 'Show filters' : 'Hide filters';
            event.currentTarget.setAttribute('aria-expanded', String(!isHidden));
        }
    }).render();
    toggleButton.setAttribute('aria-controls', form.id);
    toggleButton.setAttribute('aria-expanded', 'false');

    header.append(toggleButton);
    header.after(filter)
}

export default createFilter