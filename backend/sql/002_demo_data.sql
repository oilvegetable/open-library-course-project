START TRANSACTION;

INSERT INTO works (id, title, description) VALUES
  (1, '潮汐笔记', '一本关于海边城市、观测记录与日常生活的虚构随笔。'),
  (2, '城市散步手册', '两位作者合写的虚构指南，从街道和公共空间出发观察一座城市。'),
  (3, 'The Small Observatory', 'A fictional collection of notes about watching the night sky.')
ON DUPLICATE KEY UPDATE id = works.id;

INSERT INTO authors (id, name, biography) VALUES
  (1, '林岸', '课程演示使用的虚构作者，作品以城市和自然观察为主题。'),
  (2, '周禾', '课程演示使用的虚构作者，作品以地图和步行路线为主题。'),
  (3, 'Alex Finch', 'A fictional author for the course demo.')
ON DUPLICATE KEY UPDATE id = authors.id;

INSERT INTO work_authors (work_id, author_id) VALUES
  (1, 1),
  (2, 1),
  (2, 2),
  (3, 3)
ON DUPLICATE KEY UPDATE work_id = work_authors.work_id;

INSERT INTO editions (id, work_id, isbn, publisher, publication_year, language_code) VALUES
  (1, 1, '9780000000019', '校园示例出版社', 2024, 'zh'),
  (2, 1, '9780000000026', 'Campus Demo Press', 2025, 'en'),
  (3, 2, '9780000000033', '校园示例出版社', 2025, 'zh'),
  (4, 3, '9780000000040', 'Campus Demo Press', 2026, 'en')
ON DUPLICATE KEY UPDATE id = editions.id;

INSERT INTO readers (id, display_name) VALUES (1, '课程演示读者')
ON DUPLICATE KEY UPDATE id = readers.id;

COMMIT;
