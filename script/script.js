import api from './API/api.js'
import { cardList } from './components/cards/index.js';
import Header from './components/header/Header.js';
import { signInModal,signUpModal, createCardModal, deleteCardModal, updateCardModal } from './components/modal/Modal.js';
import createFilter from './utils/createFilter.js';
import pagination from './components/pagination/Pagination.js';

const root = document.getElementById('root');

const init = async () => {
  const token = await api.checkToken("checkToken")

  root.append(Header.render())
  if (api.token) {
    
    createFilter()
    const {data,pagination:dataPagination} = await api.getData('getCards', {
      limit: 9,
      page: 1,
    })
    cardList.render(data)
    pagination.update(dataPagination)
  }

  root.after(signInModal.render())
  root.after(signUpModal.render())
  root.after(createCardModal.render())
  root.after(deleteCardModal.render())
  root.after(updateCardModal.render())

}

init();

