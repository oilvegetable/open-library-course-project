START TRANSACTION;

INSERT INTO works (id, title, description, cover_path) VALUES
  (101, '傲慢与偏见', '伊丽莎白·班纳特与达西先生在交往中逐渐修正对彼此的判断。', '/covers/pride-and-prejudice.jpg'),
  (102, '爱玛', '热心撮合姻缘的爱玛，在一次次误判中重新认识身边的人。', '/covers/emma.jpg'),
  (103, '双城记', '故事穿梭于伦敦和巴黎，书写法国大革命中几个人物的命运。', '/covers/a-tale-of-two-cities.jpg'),
  (104, '艰难时世', '故事围绕一座工业城镇展开，描绘工厂、教育和家庭中的冲突。', '/covers/hard-times.jpg'),
  (105, '瓦尔登湖', '梭罗记录在瓦尔登湖畔生活的经历，写下对自然与日常生活的观察。', '/covers/walden.jpg'),
  (106, '秘密花园', '玛丽在新居发现一座封闭多年的花园，与朋友一起照料它。', '/covers/the-secret-garden.jpg'),
  (107, '时间机器', '一位发明家乘坐时间机器驶向遥远的未来，见到社会与环境的变化。', '/covers/the-time-machine.jpg'),
  (108, '星际战争', '火星来客抵达地球，一名叙述者记录入侵中的逃离与见闻。', '/covers/the-war-of-the-worlds.jpg'),
  (109, '贝格尔号航海记', '达尔文记录随贝格尔号航行时观察到的地貌、动植物与人文风景。', '/covers/the-voyage-of-the-beagle.jpg'),
  (110, '黑人的灵魂', '杜波依斯以随笔形式讨论美国黑人的生活、教育与社会处境。', '/covers/the-souls-of-black-folk.jpg')
ON DUPLICATE KEY UPDATE id = works.id;

INSERT INTO authors (id, name, biography) VALUES
  (101, '简·奥斯汀', '英国小说家，代表作有《傲慢与偏见》和《爱玛》。'),
  (102, '查尔斯·狄更斯', '英国小说家，作品描绘十九世纪的城市生活与社会变迁。'),
  (103, '亨利·戴维·梭罗', '美国作家，《瓦尔登湖》记录了他在湖畔的生活与观察。'),
  (104, '弗朗西丝·霍奇森·伯内特', '小说家和剧作家，代表作包括《秘密花园》。'),
  (105, '赫伯特·乔治·威尔斯', '英国作家，著有《时间机器》和《星际战争》等科幻作品。'),
  (106, '查尔斯·达尔文', '英国博物学家，曾随贝格尔号航行并记录沿途见闻。'),
  (107, '威廉·爱德华·伯格哈特·杜波依斯', '美国社会学家与作家，著有随笔集《黑人的灵魂》。')
ON DUPLICATE KEY UPDATE id = authors.id;

INSERT INTO work_authors (work_id, author_id) VALUES
  (101, 101), (102, 101), (103, 102), (104, 102), (105, 103),
  (106, 104), (107, 105), (108, 105), (109, 106), (110, 107)
ON DUPLICATE KEY UPDATE work_id = work_authors.work_id;

INSERT INTO editions (id, work_id, publisher, language_code) VALUES
  (101, 101, 'Standard Ebooks', 'en'),
  (102, 102, 'Standard Ebooks', 'en'),
  (103, 103, 'Standard Ebooks', 'en'),
  (104, 104, 'Standard Ebooks', 'en'),
  (105, 105, 'Standard Ebooks', 'en'),
  (106, 106, 'Standard Ebooks', 'en'),
  (107, 107, 'Standard Ebooks', 'en'),
  (108, 108, 'Standard Ebooks', 'en'),
  (109, 109, 'Standard Ebooks', 'en'),
  (110, 110, 'Standard Ebooks', 'en')
ON DUPLICATE KEY UPDATE id = editions.id;

COMMIT;
