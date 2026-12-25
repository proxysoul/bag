CREATE TABLE github (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  stars INTEGER CHECK (stars >= 0)
);

INSERT INTO github VALUES (1, NULL);
