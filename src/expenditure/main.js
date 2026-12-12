import { mount } from 'svelte'
import '../app.css'
import Expenditure from './Expenditure.svelte'

const app = mount(Expenditure, {
  target: document.getElementById('app'),
})

export default app
