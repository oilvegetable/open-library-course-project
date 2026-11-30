START TRANSACTION;

INSERT INTO works (id, title, description) VALUES
  (1, '潮汐笔记', '一本关于海边城市、观测记录与日常生活的虚构随笔。'),
  (2, '城市散步手册', '两位作者合写的虚构指南，从街道和公共空间出发观察一座城市。'),
  (3, 'The Small Observatory', 'A fictional collection of notes about watching the night sky.'),
  (4, '城市屋顶花园', '关于在城市屋顶种植与观察植物的虚构记录。'),
  (5, '城市与旧车站', '从旧车站出发，观察城市街区的变化。'),
  (6, '风从图书馆经过', '用一周的阅读和天气笔记串起图书馆里的日常。'),
  (7, '城市里的地图', '一组关于城市地图和日常导航的虚构故事。'),
  (8, '窗边植物观察', '记录窗边植物随季节发生的变化。'),
  (9, '城市夜行笔记', '记录街灯、行人和深夜仍在营业的小店。'),
  (10, '海岸线速写', '沿海岸步行时写下的观察和速写。'),
  (11, 'Reading the Weather', 'Fictional notes about observing clouds and rainfall.'),
  (12, '城市河流手帖', '从桥上和河岸步道观察一条城市河流。')
ON DUPLICATE KEY UPDATE id = works.id;

INSERT INTO authors (id, name, biography) VALUES
  (1, '林岸', '课程演示使用的虚构作者，作品以城市和自然观察为主题。'),
  (2, '周禾', '课程演示使用的虚构作者，作品以地图和步行路线为主题。'),
  (3, 'Alex Finch', 'A fictional author for the course demo.'),
  (4, '许遥', '课程演示使用的虚构作者，记录植物与天气。'),
  (5, 'Mina Park', 'A fictional author interested in weather and cities.')
ON DUPLICATE KEY UPDATE id = authors.id;

INSERT INTO work_authors (work_id, author_id) VALUES
  (1, 1),
  (2, 1),
  (2, 2),
  (3, 3),
  (4, 4),
  (5, 1),
  (6, 4),
  (7, 2),
  (8, 4),
  (9, 2),
  (10, 1),
  (11, 5),
  (12, 1),
  (12, 5)
ON DUPLICATE KEY UPDATE work_id = work_authors.work_id;

INSERT INTO editions (id, work_id, isbn, publisher, publication_year, language_code) VALUES
  (1, 1, '9780000000019', '校园示例出版社', 2024, 'zh'),
  (2, 1, '9780000000026', 'Campus Demo Press', 2025, 'en'),
  (3, 2, '9780000000033', '校园示例出版社', 2025, 'zh'),
  (4, 3, '9780000000040', 'Campus Demo Press', 2026, 'en'),
  (5, 4, NULL, '校园示例出版社', 2024, 'zh'),
  (6, 5, NULL, '校园示例出版社', 2024, 'zh'),
  (7, 6, NULL, '校园示例出版社', 2025, 'zh'),
  (8, 7, NULL, '校园示例出版社', 2025, 'zh'),
  (9, 8, NULL, '校园示例出版社', 2026, 'zh'),
  (10, 9, NULL, '校园示例出版社', 2026, 'zh'),
  (11, 10, NULL, '校园示例出版社', 2024, 'zh'),
  (12, 11, NULL, 'Campus Demo Press', 2026, 'en'),
  (13, 12, NULL, '校园示例出版社', 2026, 'zh')
ON DUPLICATE KEY UPDATE id = editions.id;

INSERT INTO readers (id, display_name) VALUES (1, '课程演示读者')
ON DUPLICATE KEY UPDATE id = readers.id;

COMMIT;
