export const catalogShelfPath = '/works/search?pageSize=50'

export const catalogTopics = [
  { key: '', title: '精选' },
  { key: 'city', title: '城市生活', workIds: [2, 4, 7, 9, 12] },
  { key: 'history', title: '城市史迹', workIds: [2, 5, 7, 12] },
  { key: 'nature', title: '自然观察', workIds: [1, 4, 8, 10] },
  { key: 'science', title: '天文与天气', workIds: [3, 11] },
  { key: 'essays', title: '随笔与手记', workIds: [1, 6, 9, 10] },
]

export function booksForTopic(books, topic) {
  return topic.workIds ? books.filter(book => topic.workIds.includes(book.id)) : books
}

export function topicLink(topic) {
  return {
    name: 'explore',
    params: { section: 'subjects' },
    query: topic.key ? { topic: topic.key } : {},
  }
}
