import Button from "../button/Button.js";
import { cardList } from "../cards/index.js";
import api from "../../API/api.js";
class Pagination {
    static instance;

    constructor({ limit, page, total, totalPages } = {}) {
        if (Pagination.instance) {
            return Pagination.instance;
        }

        this.limit = limit;
        this.page = page;
        this.total = total;
        this.totalPages = totalPages;

        Pagination.instance = this;
        this.paginationElement = document.createElement('div');
        this.paginationElement.className = 'pagination';
    }

    update({ limit, page, total, totalPages }) {
        this.searchResults = null;
        this.limit = limit;
        this.page = page;
        this.total = total;
        this.totalPages = totalPages;
        this.render()
    }

    setSearchResults(results) {
        document.querySelector('#root > ul')?.remove();
        this.searchResults = results;
        this.limit = 9;
        this.page = 1;
        this.total = results.length;
        this.totalPages = Math.ceil(this.total / this.limit);
        cardList.render(results.slice(0, this.limit));
        this.render();
    }

    async goToPage(page) {
        if (this.searchResults) {
            this.page = page;
            cardList.render(this.searchResults.slice((page - 1) * this.limit, page * this.limit));
            this.render();
            return;
        }

        const { data, pagination } = await api.getData('getCards', { limit: this.limit, page });
        cardList.render(data);
        this.update(pagination);
    }

    getVisiblePages() {
        if (this.totalPages <= 5) {
            return Array.from({ length: this.totalPages }, (_, index) => index + 1);
        }

        if (this.page <= 3) {
            return [1, 2, 3, 4, '…', this.totalPages];
        }

        if (this.page >= this.totalPages - 2) {
            return [1, '…', this.totalPages - 3, this.totalPages - 2, this.totalPages - 1, this.totalPages];
        }

        return [1, '…', this.page - 1, this.page, this.page + 1, '…', this.totalPages];
    }

    async render() {
        this.paginationElement.innerHTML = ''
        this.paginationElement.id = 'paginationElement'
        if (this.totalPages <= 1) {
            this.paginationElement.remove();
            return;
        }
        
        const previus = new Button({
            title: 'previous',
            className: '',
            type: 'button',
            id: 'previous',
            disabled: this.page <= 1,
            onClick: async (e) => {
                e.preventDefault()
                if (this.page <= 1) return;
                await this.goToPage(this.page - 1)
            }
        }).render()

        this.paginationElement.append(previus)

        this.getVisiblePages().forEach(element => {
            if (element === '…') {
                const ellipsis = document.createElement('span');
                ellipsis.className = 'pagination-ellipsis';
                ellipsis.textContent = element;
                ellipsis.setAttribute('aria-hidden', 'true');
                this.paginationElement.append(ellipsis);
                return;
            }

            const button = new Button({
                title: element,
                className: '',
                type: 'button',
                id: element.toString(),
                disabled: element === this.page,
                onClick: async (e) => {
                    e.preventDefault()
                    if (element === this.page) return;
                    e.target.disabled = true
                    await this.goToPage(element)

                }
            }).render()
            this.paginationElement.append(button)
        })
        
        const next = new Button({
            title: 'next',
            className: '',
            type: 'button',
            id: 'next',
            disabled: this.page >= this.totalPages,
            onClick: async (e) => {
                e.preventDefault()
                if (this.page >= this.totalPages) return;
                await this.goToPage(this.page + 1)


            }
        }).render()

        this.paginationElement.append(next)

        document.getElementById('root').append(this.paginationElement)

    }
}

const pagination = new Pagination();

export default pagination;