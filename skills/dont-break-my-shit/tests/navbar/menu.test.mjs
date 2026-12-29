import {test} from 'node:test'
import assert from 'node:assert/strict'
import {menu} from './menu.mjs'

test('Guest cannot see Billing',()=>{
  assert.equal(menu({role:'guest',width:900}).state().links.includes('Billing'),false)
})
test('Member can see Billing',()=>{
  assert.ok(menu({role:'member',width:900}).state().links.includes('Billing'))
})
test('Navbar collapses below 600px',()=>{
  assert.equal(menu({role:'guest',width:599}).state().open,false)
  assert.equal(menu({role:'guest',width:600}).state().open,true)
})
test('Alt+M opens the mobile menu and focuses Issues',()=>{
  const nav=menu({width:375})
  nav.keydown('Alt+M')
  assert.equal(nav.state().open,true)
  assert.equal(nav.state().focus,'Issues')
})
test('Escape closes the menu and restores focus',()=>{
  const nav=menu({width:375})
  nav.keydown('Alt+M')
  nav.keydown('Escape')
  assert.equal(nav.state().open,false)
  assert.equal(nav.state().focus,'Menu')
})
