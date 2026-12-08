export const catalogShelfPath = '/works/search?pageSize=50'

export const catalogTopics = [
  { key: '', title: '精选' },
  { key: 'city', title: '城市生活', workIds: [2, 4, 7, 9, 12, 102, 103, 104] },
  { key: 'history', title: '城市史迹', workIds: [2, 5, 7, 12, 103, 104, 110] },
  { key: 'nature', title: '自然观察', workIds: [1, 4, 8, 10, 105, 106, 109] },
  { key: 'science', title: '科学与想象', workIds: [3, 11, 107, 108, 109] },
  { key: 'essays', title: '随笔与手记', workIds: [1, 6, 9, 10, 105, 109, 110] },
]

export function booksForTopic(books, topic) {
  const matching = topic.workIds ? books.filter(book => topic.workIds.includes(book.id)) : books
  const illustrated = matching.filter(book => book.coverPath)
  return illustrated.length ? illustrated : matching
}

export function topicLink(topic) {
  return {
    name: 'explore',
    params: { section: 'subjects' },
    query: topic.key ? { topic: topic.key } : {},
  }
}
