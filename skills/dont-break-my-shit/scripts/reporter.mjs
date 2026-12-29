// Custom Node test reporter. Avoid parsing terminal text or saving test logs.
export default async function* results(events) {
  for await (const {type, data: t} of events) {
    if (type !== 'test:pass' && type !== 'test:fail') continue
    const status = t.skip ? 'skip' : t.todo ? 'todo' : type === 'test:pass' ? 'pass' : 'fail'
    yield JSON.stringify({file:t.file, name:t.name, status}) + '\n'
  }
}
