class API {
    constructor() {
        this.token = localStorage.getItem("token") || null;
        this.user = null;
        // this.baseURL = "https://medical-card-backend-production.up.railway.app/api"
        this.baseURL = "http://localhost:3000/api";

        this.URLS = {
            auth: {
                signin: "/auth/signin",
                signup: "/auth/signup",
                checkToken: "/auth/check-token"
            },
            cards: {
                create: "/cards/create",
                getCards: "/cards",
                updateCard: "/cards/update-card",
                deleteCard: "/cards/delete-card",
                search: "/cards/search"
            },

        };
    }

    async parseResponse(response) {
        let data;
        try {
            data = await response.json();
        } catch {
            throw new Error(response.ok
                ? "The server returned an invalid response."
                : `Request failed with status ${response.status}.`);
        }

        if (!response.ok) {
            const error = new Error(data.message || `Request failed with status ${response.status}.`);
            error.errors = data.errors || [];
            throw error;
        }

        return data;
    }

    async getData(URLid,params) {
        try {
            const response = await fetch(`${this.baseURL}${this.URLS.cards[URLid]}?${this.createQueryParams(params)}`, {
                method: "GET",
                headers: {
                    "Content-Type": "application/json",
                    ...(this.token && {
                        Authorization: `Bearer ${this.token}`
                    })
                }
            });

            return this.parseResponse(response);
        } catch (error) {
            console.log(error)
      }
    }

    async getDataSearch(URLid, data) {
        const response = await fetch(`${this.baseURL}${this.URLS.cards[URLid]}?${this.createQueryParams(data)}`, {
            method: "GET",
            headers: {
                "Content-Type": "application/json",
                ...(this.token && {
                    Authorization: `Bearer ${this.token}`
                })
            }
        });


        return  await this.parseResponse(response);
    }

    createQueryParams(params) {
        return new URLSearchParams(
            Object.entries(params).filter(([, value]) => value !== '' && value !== null && value !== undefined)
        ).toString();
    }

    async getById(URLid, id) {
        const response = await fetch(`${this.baseURL}${this.URLS.cards[URLid]}/${id}`, {
            method: "GET",
            headers: {
                "Content-Type": "application/json",
                ...(this.token && {
                    Authorization: `Bearer ${this.token}`
                })
            }
        });

        return this.parseResponse(response);
    }
    


    async postData(data, URLid) {
        const response = await fetch(`${this.baseURL}/${URLid}`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                ...(this.token && {
                    Authorization: `Bearer ${this.token}`
                })
            },
            body: JSON.stringify(data)
        });


        return this.parseResponse(response);
    }

    async putData(data, URLid,id) {
        const response = await fetch(`${this.baseURL}${this.URLS.cards[URLid]}/${id}`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json",
                ...(this.token && {
                    Authorization: `Bearer ${this.token}`
                })
            },
            body: JSON.stringify(data)
        });

        return this.parseResponse(response);
    }

    async deleteData(URLid,id) {
        const response = await fetch(`${this.baseURL}${this.URLS.cards[URLid]}/${id}`, {
            method: "DELETE",
            headers: {
                "Content-Type": "application/json",
                ...(this.token && {
                    Authorization: `Bearer ${this.token}`
                })
            }
        });

        return this.parseResponse(response);
    }

    async auth(formData, URLid) {
        const response = await fetch(
            `${this.baseURL}${this.URLS.auth[URLid]}`,
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(formData)
            }
        );

        const data = await this.parseResponse(response);
        this.token = data.token;
        this.user = data.user;
        localStorage.setItem("token", this.token);
        return this.token;
    }

    async checkToken(URLid) {
        try {
            const response = await fetch(`${this.baseURL}${this.URLS.auth[URLid]}`, {
                method: "GET",
                headers: {
                    "Content-Type": "application/json",
                    ...(this.token && {
                        Authorization: `Bearer ${this.token}`
                    })
                }
            });

            const data = await response.json();

            if (!response.ok || data.status === 'fail') {
                localStorage.removeItem("token")
                this.token = null
                this.user = null
            } else {
                this.token = data.token;
                this.user = data.user;

                localStorage.setItem("token", this.token);
            }

            return data;
        } catch (error) {
            localStorage.removeItem("token")
            this.token = null
            this.user = null
    }

    }

}


export default new API();