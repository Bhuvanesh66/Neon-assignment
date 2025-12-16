-- ============================================
-- PUBLIC DATASET: Titanic Passenger Records
-- ============================================

DROP TABLE IF EXISTS titanic_passenger CASCADE;


CREATE TABLE titanic_passenger ( passenger_id SERIAL PRIMARY KEY,
                                                             survived BOOLEAN, pclass INT CHECK (pclass IN (1,
                                                                                                            2,
                                                                                                            3)), name VARCHAR(200) NOT NULL,
                                                                                                                                   sex VARCHAR(10),
                                                                                                                                       age DECIMAL(5,2),
                                                                                                                                           sibsp INT, parch INT, ticket VARCHAR(50),
                                                                                                                                                                        fare DECIMAL(10,2),
                                                                                                                                                                             cabin VARCHAR(20),
                                                                                                                                                                                   embarked VARCHAR(1),
                                                                                                                                                                                            created_at TIMESTAMP DEFAULT NOW());

-- Indexes for optimization

CREATE INDEX idx_titanic_pclass ON titanic_passenger(pclass);


CREATE INDEX idx_titanic_sex ON titanic_passenger(sex);


CREATE INDEX idx_titanic_survived ON titanic_passenger(survived);


CREATE INDEX idx_titanic_embarked ON titanic_passenger(embarked);

