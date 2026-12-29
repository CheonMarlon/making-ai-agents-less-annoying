// Small navigation state model for the demo. The role flag simulates UI visibility.
export function menu({role,width}) {
  let expanded = false
  let focus = 'Menu'
  const mobile = width < 600
  const links = ['Issues','Writers']
  if (role === 'member') links.push('Billing')
  return {
    keydown(key) {
      if (!mobile) return
      if (key === 'Alt+M') { expanded = true; focus = links[0] }
      if (key === 'Escape' && expanded) { expanded = false; focus = 'Menu' }
    },
    state() { return {open:!mobile || expanded,focus,links:[...links]} }
  }
}
