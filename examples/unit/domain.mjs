// Pure previews for validated inputs. Server authorization remains mandatory.
export function moveBefore(ids, id, anchor = null) {
  if (!ids.includes(id)) throw new RangeError('unknown card')
  if (id === anchor) return [...ids]
  const result = ids.filter(item => item !== id)
  const index = anchor === null ? result.length : result.indexOf(anchor)
  if (index < 0) throw new RangeError('unknown anchor')
  result.splice(index, 0, id)
  return result
}

export function overdue(dueDate, localToday, done) {
  return Boolean(dueDate && !done && dueDate < localToday)
}

export function canShowMove(activeWorkspaceMember, projectRole) {
  return activeWorkspaceMember === true && ['manager', 'member'].includes(projectRole)
}
